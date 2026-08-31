package com.skillswap.service;

import com.skillswap.dto.request.CreateCategoryRequestDto;
import com.skillswap.dto.response.CategoryDto;

import java.util.List;

public interface CategoryService {

    List<CategoryDto> getAllCategories();

    CategoryDto getCategoryById(Long id);

    CategoryDto createCategory(CreateCategoryRequestDto request);
}
