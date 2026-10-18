package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category,Long> {
//    This is to understand JOIN FETCH & EntityGraph for N+1 Problem
//    @Query("""
//        SELECT DISTINCT c
//                FROM Category c
//                        JOIN FETCH c.products
//    """)
//    @EntityGraph(attributePaths = "products")
//    Page<Category> findAll(Pageable pageable);


    List<Category> findByNameContainingIgnoreCase(String categoryName);

//  comment below query but dont comment method & then try to understand why JPQL
    @Query("""
         SELECT DISTINCT c
             FROM Category c
                 JOIN c.products p
                     WHERE p.brand = :productBrand
    """)
    List<Category> findByProductBrand(String productBrand);
}
