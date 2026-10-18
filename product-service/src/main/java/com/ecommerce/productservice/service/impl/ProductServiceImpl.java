package com.ecommerce.productservice.service.impl;

import com.ecommerce.productservice.dto.request.ProductRequest;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.dto.response.ProductResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponseConstructorDTOProjection;
import com.ecommerce.productservice.entity.Category;
import com.ecommerce.productservice.entity.Product;
import com.ecommerce.productservice.exception.CategoryNotFoundException;
import com.ecommerce.productservice.exception.ProductNotFoundException;
import com.ecommerce.productservice.mapper.CategoryMapper;
import com.ecommerce.productservice.mapper.ProductMapper;
import com.ecommerce.productservice.projection.ProductSummaryResponseProjection;
import com.ecommerce.productservice.repository.CategoryRepository;
import com.ecommerce.productservice.repository.ProductRepository;
import com.ecommerce.productservice.service.ProductService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final CategoryRepository categoryRepository;
//    private final CategoryMapper categoryMapper;

    public ProductServiceImpl(ProductRepository productRepository, ProductMapper productMapper, CategoryRepository categoryRepository, CategoryMapper categoryMapper) {
        this.productRepository = productRepository;
        this.productMapper = productMapper;
        this.categoryRepository = categoryRepository;
//        this.categoryMapper = categoryMapper;
    }
//1
//    @Override
//    public ProductResponse createProduct(ProductRequest request) {
//        Product product = productMapper.toEntity(request);
//
//        Product savedProduct = productRepository.save(product);
//
//        return productMapper.toResponse(savedProduct);
//    }
    @Override
    public ProductResponse createProduct(ProductRequest request) {
        Product product = productMapper.toEntity(request);
        Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow(()->new CategoryNotFoundException("Category not found with id: "+request.getCategoryId()));
        product.setCategory(category);
        Product savedProduct = productRepository.save(product);
        return productMapper.toResponse(savedProduct);
    }
//1
//    @Override
//    public List<ProductResponse> getAllProducts(Pageable pageable) {
//        List<Product> products = productRepository.findAll();
//        return products.stream().map(productMapper::toResponse).toList(); //we can use for loops , lamba, & method reference
//    }
//2
//    @Override
//    public Page<ProductResponse> getAllProducts(Pageable pageable) {
//        Page<Product> productPage = productRepository.findAll(pageable);
//        return productPage.map(productMapper::toResponse);
//    }
    @Override
    public PageResponse<ProductResponse> getAllProducts(Pageable pageable) {
        Page<Product> productPage = productRepository.findAll(pageable);
        Page<ProductResponse> responsePage = productPage.map(productMapper::toResponse);
        return PageResponse.from(responsePage);
    }

    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id).orElseThrow(()->new ProductNotFoundException("Product not found with id: "+id));
        return productMapper.toResponse(product);
    }
//1
//    @Override
//    public ProductResponse updateProduct(Long id, ProductRequest request) {
//        Product product = productRepository.findById(id).orElseThrow(()-> new ProductNotFoundException("Product not found with id: "+id));
//
//        productMapper.updateEntity(product,request);
//
//        Product updatedProduct = productRepository.save(product);
//        return productMapper.toResponse(updatedProduct);
//    }
    @Override
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id).orElseThrow(()-> new ProductNotFoundException("Product not found with id: "+id));

        productMapper.updateEntity(product,request);
        Category category = categoryRepository.findById(request.getCategoryId()).orElseThrow(()->new CategoryNotFoundException("Category not found with id: "+request.getCategoryId()));
        product.setCategory(category);

        Product updatedProduct = productRepository.save(product);
        return productMapper.toResponse(updatedProduct);
    }

    @Override
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id).orElseThrow(()->new ProductNotFoundException("Product not found with id: "+id));
        productRepository.delete(product);
    }

    @Override
    public List<ProductResponse> getProductsByName(String productName) {
        List<Product> products = productRepository.findByNameContainingIgnoreCase(productName);
        return products.stream().map(productMapper::toResponse).toList();
    }

    @Override
    public List<ProductResponse> getProductsByBrand(String productBrand) {
        List<Product> products = productRepository.findByBrandContainingIgnoreCase(productBrand);
        return products.stream().map(productMapper::toResponse).toList();
    }

    @Override
    public List<ProductResponse> getProductsByPrice(BigDecimal productMinPrice, BigDecimal productMaxPrice) {
        if(productMinPrice.compareTo(productMaxPrice)>0){
            throw new IllegalArgumentException("Minimum price cannot be greater than maximum price");
        }
        List<Product> products = productRepository.findByPriceBetween(productMinPrice, productMaxPrice);
        return products.stream().map(productMapper::toResponse).toList();
    }

//    @Override
//    public List<ProductSummaryResponse> getProductsByCategoryName(String productCategoryName) {
//        List<Product> products = productRepository.findByCategoryName(productCategoryName);
//        return products.stream()
//                .map(productMapper::toSummaryResponse)
//                .toList();
//    }
//  This is to understand interface projections. so, commenting above part
//    @Override
//    public List<ProductSummaryResponseProjection> getProductsByCategoryName(String productCategoryName) {
//        return productRepository.findByCategoryName(productCategoryName);
//    }

    //  This is to understand constructor dto projections. so, commenting above part
    @Override
    public List<ProductSummaryResponseConstructorDTOProjection> getProductsByCategoryName(String productCategoryName) {
        return productRepository.findByCategoryName(productCategoryName);
    }
}
