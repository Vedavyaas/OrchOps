package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.AuthType;
import com.pheonix.orchopscoreservice.assets.IntegrationProvider;

public record IntegrationDTO(IntegrationProvider provider, String baseUrl, AuthType authType, String clientId, String clientSecret, String apiKey, String accessToken, String refreshToken, String scope, String config) {
}
