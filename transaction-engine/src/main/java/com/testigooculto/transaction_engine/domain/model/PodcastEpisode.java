package com.testigooculto.transaction_engine.domain.model;

import java.math.BigDecimal;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class PodcastEpisode {
    private final UUID id;
    private final String title;
    private final String description;
    private final String audioPath;
    private final BigDecimal cost;
    private final boolean isPremium;
    @Builder.Default
    private final boolean unlocked = false;
}
