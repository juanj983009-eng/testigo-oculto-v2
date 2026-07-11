package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.UUID;
import org.springframework.stereotype.Component;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeUnlockRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PodcastEpisodeUnlockPersistenceAdapter implements PodcastEpisodeUnlockRepository {

    private final SpringDataPodcastEpisodeUnlockRepository springDataPodcastEpisodeUnlockRepository;

    @Override
    public void save(UUID accountId, UUID episodeId) {
        PodcastEpisodeUnlock unlock = PodcastEpisodeUnlock.builder()
                .accountId(accountId)
                .episodeId(episodeId)
                .build();
        springDataPodcastEpisodeUnlockRepository.save(unlock);
    }

    @Override
    public boolean isEpisodeUnlocked(UUID accountId, UUID episodeId) {
        return springDataPodcastEpisodeUnlockRepository.existsByAccountIdAndEpisodeId(accountId, episodeId);
    }

    @Override
    public long count() {
        return springDataPodcastEpisodeUnlockRepository.count();
    }
}
