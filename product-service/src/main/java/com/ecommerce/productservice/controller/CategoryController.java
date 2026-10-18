package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.request.CategoryRequest;
import com.ecommerce.productservice.dto.response.CategoryDetailsResponse;
import com.ecommerce.productservice.dto.response.CategoryResponse;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }
    
    @PostMapping
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request){
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.createCategory(request));
    }
    
    @GetMapping
    public ResponseEntity<PageResponse<CategoryResponse>> getAllCategories(@PageableDefault(page = 0, size = 20, sort = "id", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(categoryService.getAllCategories(pageable));
    }

//    @GetMapping("{id}")
//    public ResponseEntity<CategoryResponse> getCategoryById(@PathVariable Long id){
//        return ResponseEntity.ok(categoryService.getCategoryById(id));
//    }
    @GetMapping("/{id}")
    public ResponseEntity<CategoryDetailsResponse> getCategoryById(@PathVariable Long id){
        return ResponseEntity.ok(categoryService.getCategoryById(id));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(@PathVariable Long id,@Valid @RequestBody CategoryRequest request){
        return ResponseEntity.ok(categoryService.updateCategory(id,request));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id){
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search/cname")
    public ResponseEntity<List<CategoryResponse>> getCategoriesByName(@RequestParam String categoryName){
        List<CategoryResponse> response = categoryService.getCategoriesByName(categoryName);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search/pbrand")
    public ResponseEntity<List<CategoryResponse>> getCategoriesByProductBrand(@RequestParam String productBrand) {
        List<CategoryResponse> response = categoryService.getCategoriesByProductBrand(productBrand);
        return ResponseEntity.ok(response);
    }
}
