package com.ecommerce.productservice.dto.response;

import java.math.BigDecimal;

public record ProductSummaryResponseConstructorDTOProjection(
        Long id,
        String name,
        BigDecimal price,
        String description,
        String brand,
        String categoryName,
        String primaryImageUrl
) {
}
