package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.request.ProductRequest;
import com.ecommerce.productservice.dto.response.PageResponse;
import com.ecommerce.productservice.dto.response.ProductResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponse;
import com.ecommerce.productservice.dto.response.ProductSummaryResponseConstructorDTOProjection;
import com.ecommerce.productservice.projection.ProductSummaryResponseProjection;
import com.ecommerce.productservice.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createProduct(request));
    }
//1
//    @GetMapping
//    public ResponseEntity<List<ProductResponse>> getAllProducts() {
//        return ResponseEntity.ok(productService.getAllProducts());
//        //return ResponseEntity.status(HttpStatus.OK).body(productService.getAllProducts());
//    }
//2
//    @GetMapping
//    public ResponseEntity<Page<ProductResponse>> getAllProducts(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "5") int size) {
//        Pageable pageable = PageRequest.of(page,size);
//        return ResponseEntity.ok(productService.getAllProducts(pageable));
//    }
//3
//    @GetMapping
//    public ResponseEntity<Page<ProductResponse>> getAllProducts(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "5") int size, @RequestParam(defaultValue = "id") String sort, @RequestParam(defaultValue = "asc") String order) {
//        //Pageable pageable = PageRequest.of(page,size, Sort.by(Sort.Direction.fromString(order),sort));
//        Sort.Direction direction = Sort.Direction.fromString(order); //we can customize exception for this using try & catch blocks
//        Sort sorting = Sort.by(direction,sort);
//        Pageable pageable = PageRequest.of(page,size,sorting);
//        return ResponseEntity.ok(productService.getAllProducts(pageable));
//    }
//4
//    @GetMapping
//    public ResponseEntity<Page<ProductResponse>> getAllProducts(@PageableDefault(page = 0,size = 5,sort = "id",direction = Sort.Direction.ASC) Pageable pageable) {
//        return ResponseEntity.ok(productService.getAllProducts(pageable));
//    }
    @GetMapping
    public ResponseEntity<PageResponse<ProductResponse>> getAllProducts(@PageableDefault(page = 0,size = 40,sort = "id",direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(productService.getAllProducts(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request){
        return ResponseEntity.ok(productService.updateProduct(id,request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search/pname")
    public ResponseEntity<List<ProductResponse>> getProductsByName(@RequestParam String productName){
        List<ProductResponse> response = productService.getProductsByName(productName);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search/pbrand")
    public ResponseEntity<List<ProductResponse>> getProductsByBrand(@RequestParam String productBrand) {
        List<ProductResponse> response = productService.getProductsByBrand(productBrand);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/search/pprice")
    public ResponseEntity<List<ProductResponse>> getProductsByPrice(@RequestParam BigDecimal productMinPrice,@RequestParam BigDecimal productMaxPrice){
        List<ProductResponse> response = productService.getProductsByPrice(productMinPrice, productMaxPrice);
        return ResponseEntity.ok(response);
    }

//    @GetMapping("/search/pcname")
//    public ResponseEntity<List<ProductSummaryResponse>> getProductsByCategoryName(@RequestParam String productCategoryName) {
//        List<ProductSummaryResponse> response = productService.getProductsByCategoryName(productCategoryName);
//        return ResponseEntity.ok(response);
//    }

//    This is to understand interface projections. so, commenting above part
//    @GetMapping("/search/pcname")
//    public ResponseEntity<List<ProductSummaryResponseProjection>> getProductsByCategoryName(@RequestParam String productCategoryName) {
//        List<ProductSummaryResponseProjection> response = productService.getProductsByCategoryName(productCategoryName);
//        return ResponseEntity.ok(response);
//    }

    //    This is to understand constructor dto projections. so, commenting above part
    @GetMapping("/search/pcname")
    public ResponseEntity<List<ProductSummaryResponseConstructorDTOProjection>> getProductsByCategoryName(@RequestParam String productCategoryName) {
        List<ProductSummaryResponseConstructorDTOProjection> response = productService.getProductsByCategoryName(productCategoryName);
        return ResponseEntity.ok(response);
    }
}
