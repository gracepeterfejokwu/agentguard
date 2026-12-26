use super::*;
use soroban_sdk::{
    testutils::Address as _,
    Address, Env,
};

#[test]
fn test_register_agent() {
    let env = Env::default();
    env.mock_all_auths();

    let owner = Address::generate(&env);
    let agent = Address::generate(&env);

    let contract_id = env.register(AgentGuard, ());
    let client = AgentGuardClient::new(&env, &contract_id);

    client.register(&owner, &agent, &100);

    let config = client.get_agent();

    assert_eq!(config.spending_limit, 100);
    assert_eq!(config.total_spent, 0);
    assert_eq!(config.enabled, true);
}

#[test]
fn test_authorize_spending_within_limit() {
    let env = Env::default();
    env.mock_all_auths();

    let owner = Address::generate(&env);
    let agent = Address::generate(&env);

    let contract_id = env.register(AgentGuard, ());
    let client = AgentGuardClient::new(&env, &contract_id);

    client.register(&owner, &agent, &100);

    let approved = client.authorize_spend(&40);

    assert_eq!(approved, true);
    assert_eq!(client.get_agent().total_spent, 40);
}

#[test]
fn test_reject_spending_above_limit() {
    let env = Env::default();
    env.mock_all_auths();

    let owner = Address::generate(&env);
    let agent = Address::generate(&env);

    let contract_id = env.register(AgentGuard, ());
    let client = AgentGuardClient::new(&env, &contract_id);

    client.register(&owner, &agent, &100);

    let approved = client.authorize_spend(&120);

    assert_eq!(approved, false);
    assert_eq!(client.get_agent().total_spent, 0);
}

#[test]
fn test_disabled_agent_cannot_spend() {
    let env = Env::default();
    env.mock_all_auths();

    let owner = Address::generate(&env);
    let agent = Address::generate(&env);

    let contract_id = env.register(AgentGuard, ());
    let client = AgentGuardClient::new(&env, &contract_id);

    client.register(&owner, &agent, &100);
    client.set_enabled(&false);

    let approved = client.authorize_spend(&20);

    assert_eq!(approved, false);
    assert_eq!(client.get_agent().total_spent, 0);
}

#[test]
fn test_owner_can_update_spending_limit() {
    let env = Env::default();
    env.mock_all_auths();

    let owner = Address::generate(&env);
    let agent = Address::generate(&env);

    let contract_id = env.register(AgentGuard, ());
    let client = AgentGuardClient::new(&env, &contract_id);

    client.register(&owner, &agent, &100);
    client.update_limit(&200);

    assert_eq!(client.get_agent().spending_limit, 200);
}