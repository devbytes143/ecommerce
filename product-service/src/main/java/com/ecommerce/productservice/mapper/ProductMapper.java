package com.ecommerce.productservice.mapper;

import com.ecommerce.productservice.dto.request.ProductRequest;
import com.ecommerce.productservice.dto.response.ProductResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponse;
import com.ecommerce.productservice.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {
    private final CategoryMapper categoryMapper;

    public ProductMapper(CategoryMapper categoryMapper) {
        this.categoryMapper = categoryMapper;
    }

    public Product toEntity(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.setBrand(request.getBrand());
        product.setDescription(request.getDescription());
        product.setPrimaryImageUrl(request.getPrimaryImageUrl());
        product.setImageUrls(request.getImageUrls());
        return product;
    }
    public ProductResponse toResponse(Product product) {
        ProductResponse response = new ProductResponse();
        response.setId(product.getId());
        response.setName(product.getName());
        response.setPrice(product.getPrice());
        response.setBrand(product.getBrand());
        response.setDescription(product.getDescription());
        if(product.getCategory()!=null)
        {
            response.setCategory(categoryMapper.toResponse(product.getCategory()));
        }
        response.setPrimaryImageUrl(product.getPrimaryImageUrl());
        response.setImageUrls(product.getImageUrls());
        return response;
    }
    public void updateEntity(Product product,ProductRequest request) {
        product.setName(request.getName());
        product.setPrice(request.getPrice());
        product.setBrand(request.getBrand());
        product.setDescription(request.getDescription());
        product.setPrimaryImageUrl(request.getPrimaryImageUrl());
        product.setImageUrls(request.getImageUrls());
    }

    public ProductSummaryResponse toSummaryResponse(Product product) {
        ProductSummaryResponse response = new ProductSummaryResponse();
        response.setId(product.getId());
        response.setName(product.getName());
        response.setPrice(product.getPrice());
        response.setBrand(product.getBrand());
        return response;
    }
}
