package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.dto.request.CategoryRequest;
import com.ecommerce.productservice.dto.response.CategoryDetailsResponse;
import com.ecommerce.productservice.dto.response.CategoryResponse;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.entity.Category;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.exception.CategoryNotFoundException;
import com.ecommerce.productservice.mapper.CategoryMapper;
import com.ecommerce.productservice.repository.CategoryRepository;
import com.ecommerce.productservice.service.CategoryService;
import jakarta.persistence.EntityGraph;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {
    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    public CategoryServiceImpl(CategoryRepository categoryRepository, CategoryMapper categoryMapper) {
        this.categoryRepository = categoryRepository;
        this.categoryMapper = categoryMapper;
    }

    @Override
    public CategoryResponse createCategory(CategoryRequest request) {
        Category category = categoryMapper.toEntity(request);

//        This is to understand CascadeType.PERSIST
//        Product p = new Product();
//        p.setName("Persist Product");
//        p.setBrand("Brand_100");
//        p.setPrice(new BigDecimal(1000000));
//        p.setDescription("PERSIST Description");
//        p.setCategory(category);
//        List<Product> products = new ArrayList<>();
//        products.add(p);
//        category.setProducts(products);

        Category savedCategory = categoryRepository.save(category);
        return categoryMapper.toResponse(savedCategory);
    }

    @Override
    public PageResponse<CategoryResponse> getAllCategories(Pageable pageable) {
        Page<Category> categoryPage = categoryRepository.findAll(pageable);
//        This is to understand JOIN FETCH & EntityGraph for N+1 Problem
//        categoryPage.forEach(category -> {
//            System.out.println(category.getProducts().size());
//        });
        Page<CategoryResponse> responsePage = categoryPage.map(categoryMapper::toResponse);
        return PageResponse.from(responsePage);
    }

//    @Override
//    public CategoryResponse getCategoryById(Long id) {
//        Category category = categoryRepository.findById(id).orElseThrow(()->new CategoryNotFoundException("Category not found with id: "+id));
//        return categoryMapper.toResponse(category);
//    }
    @Override
    public CategoryDetailsResponse getCategoryById(Long id) {
        Category category = categoryRepository.findById(id).orElseThrow(()->new CategoryNotFoundException("Category not found with id: "+id));
        return categoryMapper.toDetailsResponse(category);
    }

    @Override
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id).orElseThrow(()-> new CategoryNotFoundException("Category not found with id: "+id));

//        This is to understand Cascade.MERGE
//        categoryMapper.updateEntity(category,request);
//        category.getProducts().get(0).setDescription("Description changed from PERSIST to MERGE");

//        This is to understand OrphanRemoval - Parent Exists Child will be deleted
//        for(Product p : new ArrayList<>(category.getProducts()))
//        {
//            category.removeProduct(p);
//        }

        categoryMapper.updateEntity(category, request);

        Category updatedCategory = categoryRepository.save(category);
        return categoryMapper.toResponse(updatedCategory);
    }

    @Override
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id).orElseThrow(()->new CategoryNotFoundException("Category no found with id: "+id));

//        This is to understand CascadeType.REMOVE &OrphanRemoval - Parent & Child will be deleted
//        for(Product p : new ArrayList<>(category.getProducts()))
//        {
//            category.removeProduct(p);
//        }

        categoryRepository.delete(category);
    }

    @Override
    public List<CategoryResponse> getCategoriesByName(String categoryName) {
        List<Category> categories = categoryRepository.findByNameContainingIgnoreCase(categoryName);
        return categories.stream().map(categoryMapper::toResponse).toList();
    }

    @Override
    public List<CategoryResponse> getCategoriesByProductBrand(String productBrand) {
        List<Category> categories = categoryRepository.findByProductBrand(productBrand);
        return categories.stream().map(categoryMapper::toResponse).toList();
    }
}
