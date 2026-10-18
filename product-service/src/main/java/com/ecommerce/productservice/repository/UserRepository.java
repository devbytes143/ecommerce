package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Long> {
    boolean existsByEmail(String email);
    boolean existsByMobileNumber(String mobileNumber);
    boolean existsByUserName(String userName);

    boolean existsByUserNameAndIdNot(String userName, Long Id);
    boolean existsByMobileNumberAndIdNot(String mobileNumber, Long Id);

    Optional<User> findByEmail(String email);
    Optional<User> findByMobileNumber(String mobileNumber);
    Optional<User> findByUserName(String username);
    Optional<User> findByUserNameOrEmailOrMobileNumber(String username, String email, String mobileNumber);
    Optional<User> findByEmailOrMobileNumber(String email, String mobileNumber);
}
