package com.testigooculto.transaction_engine.domain.ports.outbound;

import java.util.UUID;

public interface PodcastEpisodeUnlockRepository {
    void save(UUID accountId, UUID episodeId);
    boolean isEpisodeUnlocked(UUID accountId, UUID episodeId);
    long count();
}
