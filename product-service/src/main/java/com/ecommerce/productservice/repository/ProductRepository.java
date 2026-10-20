package com.ecommerce.productservice.repository;

import com.ecommerce.productservice.dto.response.ProductSummaryResponseConstructorDTOProjection;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.projection.ProductSummaryResponseProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product,Long> {
    List<Product> findByNameContainingIgnoreCase(String productName);
    List<Product> findByBrandContainingIgnoreCase(String productBrand);
    List<Product> findByPriceBetween(BigDecimal productMinPrice,BigDecimal productMaxPrice);

//    @Query("""
//        SELECT p
//            FROM Product p
//                WHERE p.category.name = :productCategoryName
//    """)
//    List<Product> findByCategoryName(@Param("productCategoryName") String productCategoryName);
//    This is to understand interface projections. so, commenting above part
//      List<ProductSummaryResponseProjection> findByCategoryName(String productCategoryName);

//    This is to understand constructor dto projections. so, commenting above part
    @Query("""
        SELECT new com.ecommerce.productservice.dto.response.ProductSummaryResponseConstructorDTOProjection(p.id,p.name,p.price,p.description,p.brand,c.name, p.primaryImageUrl) 
        FROM Product p
        JOIN p.category c  
        WHERE c.name = :productCategoryName
""")
    List<ProductSummaryResponseConstructorDTOProjection> findByCategoryName(@Param("productCategoryName") String productCategoryName);

//    Comment above method along with query & comment below query but dont comment method & then try to understand why JPQL
//    @Query("""
//        SELECT p
//            FROM Product p
//                WHERE p.category.name = :productCategoryName
//    """)
//    List<Product> findByCategory(@Param("productCategoryName") String productCategoryName);
}
