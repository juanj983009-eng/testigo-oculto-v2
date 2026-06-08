package com.testigooculto.transaction_engine.domain.ports.outbound;

import java.io.InputStream;

public interface EpisodeStorageService {
    String store(String filename, InputStream audioStream);
}
