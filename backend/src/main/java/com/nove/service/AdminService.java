package com.nove.service;

import com.nove.entity.PlatformSettings;
import com.nove.repository.PlatformSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final PlatformSettingsRepository settingsRepository;

    public PlatformSettings getSettings() {
        return settingsRepository.findAll().stream()
                .findFirst()
                .orElse(new PlatformSettings());
    }

    public PlatformSettings updateSettings(Map<String, String> settings) {
        PlatformSettings platformSettings = getSettings();
        // TODO: Map the settings map to individual fields
        // platformSettings.setSettings(settings);
        return settingsRepository.save(platformSettings);
    }
}
