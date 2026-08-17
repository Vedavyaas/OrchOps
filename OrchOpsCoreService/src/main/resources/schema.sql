CREATE TABLE IF NOT EXISTS company (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(255),
    description TEXT,
    created_at TIMESTAMP,
    owner_name VARCHAR(255),
    role VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255),
    password VARCHAR(255),
    email VARCHAR(255),
    company_id BIGINT,
    role VARCHAR(255),
    enabled BOOLEAN,
    created_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS developer (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255),
    role VARCHAR(255),
    availability VARCHAR(255),
    overall_score DOUBLE,
    experience DOUBLE,
    skills VARCHAR ARRAY,
    company_id BIGINT
);

CREATE TABLE IF NOT EXISTS project (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    project_key VARCHAR(255),
    description TEXT,
    status VARCHAR(255),
    project_type VARCHAR(255),
    manager_id BIGINT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS integration (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT,
    provider VARCHAR(255),
    base_url VARCHAR(255),
    auth_type VARCHAR(255),
    client_id VARCHAR(255),
    client_secret VARCHAR(255),
    api_key VARCHAR(255),
    access_token VARCHAR(255),
    refresh_token VARCHAR(255),
    scopes TEXT,
    config TEXT
);

CREATE TABLE IF NOT EXISTS project_developer (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT,
    developer_id BIGINT
);
