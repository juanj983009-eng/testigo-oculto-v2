package com.testigooculto.transaction_engine.domain.ports.outbound;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import com.testigooculto.transaction_engine.domain.model.PodcastEpisode;

public interface PodcastEpisodeRepository {
    PodcastEpisode save(PodcastEpisode episode);
    PodcastEpisode update(PodcastEpisode episode);
    Optional<PodcastEpisode> findById(UUID id);
    List<PodcastEpisode> findAll();
}
