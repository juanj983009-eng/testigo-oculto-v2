package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SpringDataPodcastEpisodeUnlockRepository extends JpaRepository<PodcastEpisodeUnlock, UUID> {
    boolean existsByAccountIdAndEpisodeId(UUID accountId, UUID episodeId);
}
