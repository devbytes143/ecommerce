package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.dto.request.ChangePasswordRequest;
import com.ecommerce.productservice.dto.request.UserLoginRequest;
import com.ecommerce.productservice.dto.request.UserRegistrationRequest;
import com.ecommerce.productservice.dto.request.UserUpdateRequest;
import com.ecommerce.productservice.dto.response.UserLoginResponse;
import com.ecommerce.productservice.dto.response.UserResponse;
import com.ecommerce.productservice.entity.User;
import com.ecommerce.productservice.enums.Role;
import com.ecommerce.productservice.exception.InvalidPasswordException;
import com.ecommerce.productservice.exception.PasswordMismatchException;
import com.ecommerce.productservice.exception.UserAlreadyExistsException;
import com.ecommerce.productservice.mapper.UserMapper;
import com.ecommerce.productservice.repository.UserRepository;
import com.ecommerce.productservice.security.JwtService;
import com.ecommerce.productservice.security.UserDetailsImpl;
import com.ecommerce.productservice.service.UserService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public UserServiceImpl(UserRepository userRepository, UserMapper userMapper,PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager, JwtService jwtService) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Override
    public UserResponse registerUser(UserRegistrationRequest request) {
        if(userRepository.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException("Email already registered");
        }
        if(userRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new UserAlreadyExistsException("Mobile number already registered");
        }
        if(userRepository.existsByUserName(request.getUserName())) {
            throw new UserAlreadyExistsException("Username already exists");
        }
        User user = userMapper.toEntity(request);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(Role.CUSTOMER);
        user.setEnabled(Boolean.TRUE);
        User savedUser = userRepository.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Override
    public UserLoginResponse loginUser(UserLoginRequest request) {
        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getEmail(),
                                request.getPassword()
                        )
                );
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        String token = jwtService.generateToken(userDetails);
        User user = userDetails.getUser();

        UserLoginResponse response = new UserLoginResponse();
        response.setAccessToken(token);
        response.setTokenType("Bearer");
        response.setExpiresIn(3600L);
        response.setUser(userMapper.toResponse(user));
        return response;
    }

    @Override
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return userMapper.toResponse(user);
    }

    @Override
    public UserResponse updateCurrentUser(String email, UserUpdateRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if(userRepository.existsByUserNameAndIdNot(request.getUserName(), user.getId())) {
            throw new UserAlreadyExistsException("Username already exists");
        }
        if(userRepository.existsByMobileNumberAndIdNot(request.getMobileNumber(), user.getId())) {
            throw new UserAlreadyExistsException("Mobile number already registered");
        }
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setUserName(request.getUserName());
        user.setMobileNumber(request.getMobileNumber());

        User updatedUser = userRepository.save(user);

        return userMapper.toResponse(updatedUser);
    }

    @Override
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if(!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new InvalidPasswordException("Current password is incorrect");
        }

        if(!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new PasswordMismatchException("New password and confirm password do not match");
        }

        if(passwordEncoder.matches(request.getNewPassword(), user.getPassword())) {
            throw new PasswordMismatchException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
}
