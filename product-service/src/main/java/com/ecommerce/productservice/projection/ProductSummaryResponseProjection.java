package com.ecommerce.productservice.projection;


import com.fasterxml.jackson.annotation.JsonPropertyOrder;

import java.math.BigDecimal;

@JsonPropertyOrder({"id","name","price","brand","category"})
public interface ProductSummaryResponseProjection {
    Long getId();
    String getName();
    BigDecimal getPrice();
    String getBrand();

    Category getCategory();
    interface Category{
        String getName();
    }
}
