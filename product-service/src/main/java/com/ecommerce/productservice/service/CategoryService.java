package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.request.CategoryRequest;
import com.ecommerce.productservice.dto.response.CategoryDetailsResponse;
import com.ecommerce.productservice.dto.response.CategoryResponse;
import com.ecommerce.productservice.dto.response.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface CategoryService {
    CategoryResponse createCategory(CategoryRequest request);
    PageResponse<CategoryResponse> getAllCategories(Pageable pageable);
//    CategoryResponse getCategoryById(Long id);
    CategoryDetailsResponse getCategoryById(Long id);
    CategoryResponse updateCategory(Long id, CategoryRequest request);
    void deleteCategory(Long id);
    List<CategoryResponse> getCategoriesByName(String categoryName);

    List<CategoryResponse> getCategoriesByProductBrand(String productBrand);
}
