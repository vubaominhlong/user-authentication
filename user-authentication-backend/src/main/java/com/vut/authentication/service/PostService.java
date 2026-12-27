package com.vut.authentication.service;

import com.vut.authentication.dto.PagedResponse;
import com.vut.authentication.dto.PostDto;
import com.vut.authentication.dto.PostRequest;
import com.vut.authentication.entity.Post;
import com.vut.authentication.entity.User;
import com.vut.authentication.repository.PostRepository;
import com.vut.authentication.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PostService {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Caching(
        put = @CachePut(value = "postById", key = "#result.id"),
        evict = {
            @CacheEvict(value = "allPosts", allEntries = true),
            @CacheEvict(value = "postsByAuthor", allEntries = true),
            @CacheEvict(value = "postsByTitle", allEntries = true)
        }
    )
    public PostDto createPost (Long authorId, PostRequest postRequest) {
        User author = userRepository.findById(authorId)
            .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = new Post();
        post.setTitle(postRequest.getTitle());
        post.setContent(postRequest.getContent());
        post.setAuthor(author);

        Post savePost = postRepository.save(post);
        return convertToDto(savePost);
    }

    @Cacheable(value = "postById", key = "#id")
    public PostDto getPostById (Long postId) {
        Post post = postRepository.findById(postId)
            .orElseThrow(() -> new RuntimeException("Post not found"));
        return convertToDto(post);
    }

    @Cacheable(value = "allPosts", key = "'page_' + #page + '_size_' + #size")
    public PagedResponse<PostDto> getAllPostPaged(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Post> result = postRepository.findAll(pageable);
        List<PostDto> content = result.getContent().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
        return new PagedResponse<>(
            content,
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages(),
            result.isFirst(),
            result.isLast()
        );
    }

    @Cacheable(value = "postByTitle", key = "'page_' + #page + '_size_' + #size + '_q_' + $title" )
    public PagedResponse<PostDto> searchPostsByTitlePaged (String title, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Post> result = postRepository.findByTitleContainingIgnoreCase(title, pageable);
        List<PostDto> content = result.getContent().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
        return new PagedResponse<>(
            content,
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages(),
            result.isFirst(),
            result.isLast()
        );
    }

    @Cacheable(value = "postsByAuthor", key = "#authorId")
    public List<PostDto> getPostsByAuthor(Long authorId) {
        return postRepository.findByAuthorId(authorId)
            .stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }

    @Caching(
        put = @CachePut(value = "postById", key = "#result.id"),
        evict = {
            @CacheEvict(value = "allPosts", allEntries = true),
            @CacheEvict(value = "postsByAuthor", allEntries = true),
            @CacheEvict(value = "postsByTitle", allEntries = true)
        }
    )
    public PostDto updatePost(Long id, PostRequest postRequest) {
        Post post = postRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Post not found"));

        if (postRequest.getTitle() != null) {
            post.setTitle(postRequest.getTitle());
        }

        if (postRequest.getContent() != null) {
            post.setContent(postRequest.getContent());
        }

        Post updatePost = postRepository.save(post);
        return convertToDto(updatePost);
    }

    @Caching(evict = {
        @CacheEvict(value = "postById", key = "#id"),
        @CacheEvict(value = "allPosts", allEntries = true),
        @CacheEvict(value = "postsByAuthor", allEntries = true),
        @CacheEvict(value = "postsByTitle", allEntries = true),
    })
    public void deletePost(Long id) {
        if (!postRepository.existsById(id)) {
            throw new RuntimeException("Post not found");
        }
        postRepository.deleteById(id);
    }


    private PostDto convertToDto(Post post) {
        return new PostDto(
          post.getId(),
          post.getTitle(),
          post.getContent(),
          post.getAuthor().getId(),
          post.getAuthor().getUsername(),
          post.getCreatedAt(),
          post.getUpdatedAt()
        );
    }
}
