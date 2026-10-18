package com.ecommerce.productservice.security;

import com.ecommerce.productservice.entity.User;
import com.ecommerce.productservice.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }


    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
//        return userRepository.findByEmail(username).map(UserDetailsImpl::new).orElseThrow(() -> new UsernameNotFoundException("User not found"));
//        return userRepository.findByEmail(username).map(user -> new UserDetailsImpl(user)).orElseThrow(() -> new UsernameNotFoundException("User not found"));
//        Optional<User> optionalUser = userRepository.findByEmail(username);
//        if(optionalUser.isPresent()) {
//            return new UserDetailsImpl(optionalUser.get());
//        }
//        else {
//            throw new UsernameNotFoundException("User not found");
//        }
        User user = userRepository.findByEmail(username)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found"));

        return new UserDetailsImpl(user);
    }
}
