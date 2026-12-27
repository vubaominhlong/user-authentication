package com.vut.authentication.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.*;

import java.time.Duration;
import java.util.Map;

@Configuration
public class CacheConfig {

    public RedisCacheConfiguration redisCacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
            .disableCachingNullValues()
            .serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(GenericJacksonJsonRedisSerializer.builder()
                    .build()));
    }

    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        GenericJacksonJsonRedisSerializer valueSerializer = GenericJacksonJsonRedisSerializer.builder()
            .enableSpringCacheNullValueSupport()
            .build();
        return RedisCacheManager.builder(connectionFactory)
            .cacheDefaults(cacheConfig(Duration.ofMinutes(5), valueSerializer))
            .withInitialCacheConfigurations(Map.of(
                "userById", cacheConfig(Duration.ofMinutes(10), valueSerializer),
                "usersByUsername", cacheConfig(Duration.ofMinutes(10), valueSerializer),
                "postById", cacheConfig(Duration.ofMinutes(10), valueSerializer),
                "allPost", cacheConfig(Duration.ofMinutes(2), valueSerializer),
                "postsByAuthor", cacheConfig(Duration.ofMinutes(2), valueSerializer),
                "postsByTitle", cacheConfig(Duration.ofMinutes(2), valueSerializer)
            ))
            .transactionAware()
            .build();
    }

    private RedisCacheConfiguration cacheConfig(Duration ttl, GenericJacksonJsonRedisSerializer valueSerializer) {
        return RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(ttl)
            .disableCachingNullValues()
            .serializeKeysWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(valueSerializer));
    }
}
