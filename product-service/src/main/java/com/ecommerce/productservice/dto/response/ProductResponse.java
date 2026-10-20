package com.ecommerce.productservice.dto.response;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import java.math.BigDecimal;
import java.util.List;

//@JsonPropertyOrder annotation used to get fields in given order
@JsonPropertyOrder({
        "id",
        "name",
        "price",
        "brand",
        "description",
        "category",
        "primaryImageUrl",
        "imageUrls"
})
public class ProductResponse {
    private Long id;
    private String name;
    private BigDecimal price;
    private String brand;
    private String description;

    //@JsonIgnore
    //keeping @JsonIgnore on category field prevents displaying category for products
    //@JsonBackReference
    //Keeping @JsonBackReference on category field prevents serialization of this field - results in losing parent(category) when accessing child(product) | @JsonManagedReference
    private CategoryResponse category;

    private String primaryImageUrl;

    private List<String> imageUrls;

    public ProductResponse() {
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

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public CategoryResponse getCategory() {
        return category;
    }

    public void setCategory(CategoryResponse category) {
        this.category = category;
    }

    public String getPrimaryImageUrl() {
        return primaryImageUrl;
    }

    public void setPrimaryImageUrl(String primaryImageUrl) {
        this.primaryImageUrl = primaryImageUrl;
    }

    public List<String> getImageUrls() {
        return imageUrls;
    }

    public void setImageUrls(List<String> imageUrls) {
        this.imageUrls = imageUrls;
    }
}
