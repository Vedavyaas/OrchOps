package com.pheonix.orchopscoreservice.repository;

import com.pheonix.orchopscoreservice.assets.AuthType;
import com.pheonix.orchopscoreservice.assets.IntegrationProvider;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

@Table("integration")
public class IntegrationEntity {

    @Id
    private Long id;

    private Long projectId;

    private IntegrationProvider provider;

    private String baseUrl;

    private AuthType authType;

    private String clientId;

    private String clientSecret;

    private String apiKey;

    private String accessToken;

    private String refreshToken;

    private String scopes;

    private String config;

    public IntegrationEntity() {
    }

    public IntegrationEntity(Long projectId, IntegrationProvider provider, String baseUrl, AuthType authType, String clientId, String clientSecret, String apiKey, String accessToken, String refreshToken, String scopes, String config) {
        this.projectId = projectId;
        this.provider = provider;
        this.baseUrl = baseUrl;
        this.authType = authType;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.apiKey = apiKey;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.scopes = scopes;
        this.config = config;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public IntegrationProvider getProvider() {
        return provider;
    }

    public void setProvider(IntegrationProvider provider) {
        this.provider = provider;
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public AuthType getAuthType() {
        return authType;
    }

    public void setAuthType(AuthType authType) {
        this.authType = authType;
    }

    public String getClientId() {
        return clientId;
    }

    public void setClientId(String clientId) {
        this.clientId = clientId;
    }

    public String getClientSecret() {
        return clientSecret;
    }

    public void setClientSecret(String clientSecret) {
        this.clientSecret = clientSecret;
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public void setAccessToken(String accessToken) {
        this.accessToken = accessToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }

    public void setRefreshToken(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getScopes() {
        return scopes;
    }

    public void setScopes(String scopes) {
        this.scopes = scopes;
    }

    public String getConfig() {
        return config;
    }

    public void setConfig(String config) {
        this.config = config;
    }
}