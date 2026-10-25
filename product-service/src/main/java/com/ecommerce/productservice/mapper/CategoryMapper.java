package com.ecommerce.productservice.mapper;

import com.ecommerce.productservice.dto.request.CategoryRequest;
import com.ecommerce.productservice.dto.response.CategoryDetailsResponse;
import com.ecommerce.productservice.dto.response.CategoryResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponse;
import com.ecommerce.productservice.entity.Category;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {
//    private final ProductMapper productMapper;
//
//    public CategoryMapper(ProductMapper productMapper) {
//        this.productMapper = productMapper;
//    }

    public Category toEntity(CategoryRequest request)
    {
        Category category = new Category();
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
        return category;
    }
    public CategoryResponse toResponse(Category category) {
        CategoryResponse response = new CategoryResponse();
        response.setId(category.getId());
        response.setName(category.getName());
        response.setDescription(category.getDescription());
        response.setImageUrl(category.getImageUrl());
        return response;
    }
    public void updateEntity(Category category, CategoryRequest request)
    {
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
    }

//    public CategoryDetailsResponse toDetailsResponse(Category category)
//    {
//        CategoryDetailsResponse response = new CategoryDetailsResponse();
//        response.setId(category.getId());
//        response.setName(category.getName());
//        response.setProducts(category.getProducts().stream().map(productMapper::toSummaryResponse).toList());
//        return response;
//    }
    public CategoryDetailsResponse toDetailsResponse(Category category)
    {
        CategoryDetailsResponse response = new CategoryDetailsResponse();
        response.setId(category.getId());
        response.setName(category.getName());
        response.setProducts(category.getProducts().stream().map(product -> {
            ProductSummaryResponse response1 = new ProductSummaryResponse();
            response1.setId(product.getId());
            response1.setName(product.getName());
            response1.setPrice(product.getPrice());
            response1.setBrand(product.getBrand());
            return response1;
        }).toList());
        return response;
    }
}
