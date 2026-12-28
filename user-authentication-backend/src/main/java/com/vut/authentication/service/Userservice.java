package com.vut.authentication.service;

import com.vut.authentication.dto.PagedResponse;
import com.vut.authentication.dto.SignUpRequest;
import com.vut.authentication.dto.UserDto;
import com.vut.authentication.entity.User;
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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class Userservice {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Caching(put = {
        @CachePut(value = "usersById", key = "#result.id"),
        @CachePut(value = "usersByUsername", key = "#result.username")
    })
    public UserDto registerUser(SignUpRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            throw new RuntimeException("Username already exist");
        }

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new RuntimeException("Email alreay exist");
        }

        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(passwordEncoder.encode(signUpRequest.getPassword()));
        user.setFullName(signUpRequest.getFullName());
        user.setIsActive(true);

        User saveUser = userRepository.save(user);
        return convertToDto(saveUser);
    }

    @Cacheable(value = "usersByUsername", key = "#username")
    public UserDto getUsersByUsername(String username) {
        User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return convertToDto(user);
    }

    @Cacheable(value = "usersById", key = "#id")
    public UserDto getUserById (Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return convertToDto(user);
    }

    @Cacheable(value = "usersById", key = "'page_' + #page + '_size_' + #size")
    public PagedResponse<UserDto> getUsersPaged(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());
        Page<User> result = userRepository.findAll(pageable);
        List<UserDto> content = result.getContent().stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
        return new PagedResponse<>(
            content,
            result.getNumber(),
            result.getSize(),
            result.getTotalElements(),
            result.getTotalPages(),
            result.isLast(),
            result.isFirst()
        );
    }

    @Caching(put = {
        @CachePut(value = "usersById", key = "#result.id"),
        @CachePut(value = "usersByUsername", key = "#result.username")
    })
    public UserDto updateUser (Long id, UserDto userDto) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));

        if (userDto.getEmail() != null && !userDto.getEmail().equals(user.getEmail())) {
            if(userRepository.existsByEmail(userDto.getEmail())) {
                throw new RuntimeException("Email already exist");
            }
            user.setEmail(userDto.getEmail());
        }

        if (userDto.getFullName() != null) {
            user.setFullName(userDto.getFullName());
        }

        if (userDto.getIsActive() != null) {
            user.setIsActive(userDto.getIsActive());
        }

        User updateUser = userRepository.save(user);
        return convertToDto(updateUser);
    }

    @Caching(evict = {
        @CacheEvict(value = "usersById", key = "#id"),
        @CacheEvict(value = "usersByUsername", allEntries = true)
    })
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
    }

    private UserDto convertToDto (User user) {
        return new UserDto(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getFullName(),
            user.getIsActive(),
            user.getCreatedAt(),
            user.getUpdatedAt()
        );
    }
}
