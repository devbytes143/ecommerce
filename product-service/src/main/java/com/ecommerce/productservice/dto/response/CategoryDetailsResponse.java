package com.ecommerce.productservice.dto.response;

import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import java.util.List;

@JsonPropertyOrder({
        "id","name","products"
})
public class CategoryDetailsResponse {
    private Long id;
    private String name;
    private List<ProductSummaryResponse> products;

    public CategoryDetailsResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<ProductSummaryResponse> getProducts() {
        return products;
    }

    public void setProducts(List<ProductSummaryResponse> products) {
        this.products = products;
    }
}
