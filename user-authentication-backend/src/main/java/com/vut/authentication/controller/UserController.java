package com.vut.authentication.controller;

import com.vut.authentication.dto.ErrorResponse;
import com.vut.authentication.dto.PagedResponse;
import com.vut.authentication.dto.UserDto;
import com.vut.authentication.service.Userservice;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Users", description = "User Profile management endpoints")
public class UserController {

    @Autowired
    private Userservice userservice;

    @GetMapping
    @Operation(
        summary = "Get users",
        description = "Returns a paginated list of users. Page numbers are 0-based and page size is limited to 50."
    )
    public ResponseEntity<PagedResponse<UserDto>> getUsers(
        @Parameter(description = "Page number (0-based)", example = "0")
        @RequestParam(defaultValue = "0") int page,
        @Parameter(description = "Page size", example = "10")
        @RequestParam(defaultValue = "10") int size
    ) {
        int normalizedsize = Math.max(1, Math.min(size, 50));
        return ResponseEntity.ok(userservice.getUsersPaged(page, normalizedsize));
    }

    @GetMapping("/{id}")
    @Operation(
        summary = "Get user by ID",
        description = "Return a user profile by user ID"
    )
    public ResponseEntity<?> getUserById (@PathVariable Long id) {
        try {
            UserDto userDto = userservice.getUserById(id);
            return ResponseEntity.ok(userDto);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage(), 404) {
                });
        }
    }

    @PutMapping("/{id}")
    @Operation(
        summary = "Update user",
        description = "Updates editable fields for a user (emai, full name, active status)"
    )
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserDto userDto) {
        try {
            UserDto updateUser = userservice.updateUser(id, userDto);
            return ResponseEntity.ok(updateUser);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ErrorResponse(e.getMessage(), 400));
        }
    }

    @DeleteMapping("/{id}")
    @Operation(
        summary = "Delete user",
        description = "Delete a user account by ID."
    )
    public ResponseEntity<?> deleteUser (@PathVariable Long id) {
        try {
            userservice.deleteUser(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse(e.getMessage(), 404));
        }
    }
}

