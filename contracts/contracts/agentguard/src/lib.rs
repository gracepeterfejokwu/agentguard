#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, Address, Env,
};

#[contracttype]
#[derive(Clone)]
pub struct Agent {
    pub owner: Address,
    pub agent: Address,
    pub spending_limit: i128,
    pub total_spent: i128,
    pub enabled: bool,
}

#[contracttype]
pub enum DataKey {
    Agent,
}

#[contract]
pub struct AgentGuard;

#[contractimpl]
impl AgentGuard {
    // The owner registers an AI agent and sets its spending limit.
    pub fn register(
        env: Env,
        owner: Address,
        agent: Address,
        spending_limit: i128,
    ) {
        owner.require_auth();

        if spending_limit <= 0 {
            panic!("Invalid spending limit");
        }

        if owner == agent {
            panic!("Owner and agent must be different");
        }

        if env.storage().instance().has(&DataKey::Agent) {
            panic!("Agent already registered");
        }

        let config = Agent {
            owner,
            agent,
            spending_limit,
            total_spent: 0,
            enabled: true,
        };

        env.storage().instance().set(&DataKey::Agent, &config);
    }

    // Only the owner can change the spending limit.
    pub fn update_limit(env: Env, new_limit: i128) {
        let mut config: Agent = env.storage()
            .instance()
            .get(&DataKey::Agent)
            .expect("Agent not registered");

        config.owner.require_auth();

        if new_limit < config.total_spent || new_limit <= 0 {
            panic!("Invalid spending limit");
        }

        config.spending_limit = new_limit;

        env.storage().instance().set(&DataKey::Agent, &config);
    }

    // Only the owner can enable or disable the agent.
    pub fn set_enabled(env: Env, enabled: bool) {
        let mut config: Agent = env.storage()
            .instance()
            .get(&DataKey::Agent)
            .expect("Agent not registered");

        config.owner.require_auth();

        config.enabled = enabled;

        env.storage().instance().set(&DataKey::Agent, &config);
    }

    // The AI agent requests permission to spend.
    pub fn authorize_spend(env: Env, amount: i128) -> bool {
        let mut config: Agent = env.storage()
            .instance()
            .get(&DataKey::Agent)
            .expect("Agent not registered");

        config.agent.require_auth();

        if !config.enabled || amount <= 0 {
            return false;
        }

        let new_total = match config.total_spent.checked_add(amount) {
            Some(total) => total,
            None => return false,
        };

        if new_total > config.spending_limit {
            return false;
        }

        config.total_spent = new_total;

        env.storage().instance().set(&DataKey::Agent, &config);

        true
    }

    // Read the current agent configuration.
    pub fn get_agent(env: Env) -> Agent {
        env.storage()
            .instance()
            .get(&DataKey::Agent)
            .expect("Agent not registered")
    }
}

#[cfg(test)]
mod test;
