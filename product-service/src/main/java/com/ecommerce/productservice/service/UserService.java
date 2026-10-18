package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.request.ChangePasswordRequest;
import com.ecommerce.productservice.dto.request.UserLoginRequest;
import com.ecommerce.productservice.dto.request.UserRegistrationRequest;
import com.ecommerce.productservice.dto.request.UserUpdateRequest;
import com.ecommerce.productservice.dto.response.UserLoginResponse;
import com.ecommerce.productservice.dto.response.UserResponse;

public interface UserService {
    UserResponse registerUser(UserRegistrationRequest request);

    UserLoginResponse loginUser(UserLoginRequest request);

    UserResponse getCurrentUser(String email);

    UserResponse updateCurrentUser(String email, UserUpdateRequest request);

    void changePassword(String email, ChangePasswordRequest request);
}
