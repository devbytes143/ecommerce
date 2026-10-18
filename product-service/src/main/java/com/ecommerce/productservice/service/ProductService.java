package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.request.ProductRequest;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.dto.response.ProductResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponseConstructorDTOProjection;
import com.ecommerce.productservice.projection.ProductSummaryResponseProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    ProductResponse createProduct(ProductRequest request);
//1
//    List<ProductResponse> getAllProducts();
//2
//    Page<ProductResponse> getAllProducts(Pageable pageable);
    PageResponse<ProductResponse> getAllProducts(Pageable pageable);
    ProductResponse getProductById(Long id);
    ProductResponse updateProduct(Long id, ProductRequest request);
    void deleteProduct(Long id);
    List<ProductResponse> getProductsByName(String productName);
    List<ProductResponse> getProductsByBrand(String productBrand);
    List<ProductResponse> getProductsByPrice(BigDecimal productMinPrice, BigDecimal productMaxPrice);

//    List<ProductSummaryResponse> getProductsByCategoryName(String productCategoryName);
//    This is to understand interface projections. so, commenting above part
//    List<ProductSummaryResponseProjection> getProductsByCategoryName(String productCategoryName);

//    This is to understand constructor dto projections. so, commenting above part
    List<ProductSummaryResponseConstructorDTOProjection> getProductsByCategoryName(String productCategoryName);
}
