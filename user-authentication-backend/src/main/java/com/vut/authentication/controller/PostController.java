package com.vut.authentication.controller;

import com.vut.authentication.dto.ErrorResponse;
import com.vut.authentication.dto.PagedResponse;
import com.vut.authentication.dto.PostDto;
import com.vut.authentication.dto.PostRequest;
import com.vut.authentication.entity.User;
import com.vut.authentication.repository.UserRepository;
import com.vut.authentication.service.PostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@Tag(name = "Posts", description = "Post CRUD and search endpoints")
public class PostController {

    @Autowired
    private PostService postService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    @Operation(
        summary = "Create post",
        description = "Creates a new post for the currently authenticated user."
    )
    public ResponseEntity<?> createPost(@RequestBody PostRequest postRequest, Authentication authentication) {
        try {
            User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
            PostDto postDto = postService.createPost(user.getId(), postRequest);
            return ResponseEntity.status(HttpStatus.CREATED).body(postDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse(e.getMessage(), 400));
        }
    }

    @GetMapping
    @Operation(
        summary = "Get all posts",
        description = "Returns paginated posts. Use `page` (0-based) and `size` (5, 10, or 20)."
    )
    public ResponseEntity<PagedResponse<PostDto>> getAllPosts(
        @Parameter(description = "Page number (0-based)", example = "0")
        @RequestParam(defaultValue = "0") int page,
        @Parameter(description = "Page size - 5, 10, or 20", example = "10")
        @RequestParam(defaultValue = "10") int size) {
        size = (size == 5 || size == 10 || size == 20) ? size : 10;
        return ResponseEntity.ok(postService.getAllPostPaged(page, size));
    }

    @GetMapping("/{id}")
    @Operation(
        summary = "Get post by ID",
        description = "Returns a single post by post ID."
    )
    public ResponseEntity<?> getPostById(@PathVariable Long id) {
        try {
            PostDto postDto = postService.getPostById(id);
            return ResponseEntity.ok(postDto);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(ex.getMessage(), 404));
        }
    }

    @GetMapping("/author/{authorId}")
    @Operation(
        summary = "Get posts by author",
        description = "Returns all posts created by a specific author"
    )
    public ResponseEntity<?> getPostsByAuthor(@PathVariable Long authorId) {
        List<PostDto> posts = postService.getPostsByAuthor(authorId);
        return ResponseEntity.ok(posts);
    }

    @GetMapping("/search")
    @Operation(
        summary = "Search posts (paginated)",
        description = "Searches posts by title using case-insensitive partial matching, returns paginated results."
    )
    public ResponseEntity<PagedResponse<PostDto>> searchPosts (
        @RequestParam String title,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {
        size = (size == 5 || size == 10 || size ==20) ? size : 10;
        return ResponseEntity.ok(postService.searchPostsByTitlePaged(title, page, size));
    }

    @PutMapping("/{id}")
    @Operation(
        summary = "Update post",
        description = "Updates a post by ID."
    )
    public ResponseEntity<?> updatePost (@PathVariable Long id, @RequestBody PostRequest postRequest) {
        try {
            PostDto postDto = postService.updatePost(id, postRequest);
            return ResponseEntity.ok(postDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage(), 404));
        }
    }

    @DeleteMapping("/{id}")
    @Operation(
        summary = "Delete post",
        description = "Delete a post by ID."
    )
    public ResponseEntity<?> deletePost (@PathVariable Long id) {
        try {
            postService.deletePost(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage(), 404));
        }
    }
}
