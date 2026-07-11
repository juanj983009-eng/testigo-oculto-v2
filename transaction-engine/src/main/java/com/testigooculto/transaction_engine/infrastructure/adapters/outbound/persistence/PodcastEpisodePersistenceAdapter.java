package com.testigooculto.transaction_engine.infrastructure.adapters.outbound.persistence;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import com.testigooculto.transaction_engine.domain.model.PodcastEpisode;
import com.testigooculto.transaction_engine.domain.ports.outbound.PodcastEpisodeRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PodcastEpisodePersistenceAdapter implements PodcastEpisodeRepository {

    private final SpringDataPodcastEpisodeRepository springDataRepository;
    private final EntityMapper mapper;

    @Override
    public PodcastEpisode save(PodcastEpisode episode) {
        PodcastEpisodeEntity entity = mapper.toEntity(episode);
        PodcastEpisodeEntity saved = springDataRepository.save(entity);
        return mapper.toDomain(saved);
    }

    @Override
    public Optional<PodcastEpisode> findById(UUID id) {
        return springDataRepository.findById(id)
                .map(mapper::toDomain);
    }

    @Override
    public List<PodcastEpisode> findAll() {
        return springDataRepository.findAll().stream()
                .map(mapper::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public PodcastEpisode update(PodcastEpisode episode) {
        PodcastEpisodeEntity entity = springDataRepository.findById(episode.getId())
                .orElseThrow(() -> new RuntimeException("Episodio no encontrado con ID: " + episode.getId()));
        entity.setCost(episode.getCost());
        entity.setPremium(episode.isPremium());
        entity.setTitle(episode.getTitle());
        entity.setDescription(episode.getDescription());
        PodcastEpisodeEntity saved = springDataRepository.save(entity);
        return mapper.toDomain(saved);
    }
}
