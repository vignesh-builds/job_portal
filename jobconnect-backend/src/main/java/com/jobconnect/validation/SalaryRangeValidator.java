package com.jobconnect.validation;

import com.jobconnect.dto.request.JobRequest;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SalaryRangeValidator implements ConstraintValidator<ValidSalaryRange, JobRequest> {

    @Override
    public boolean isValid(JobRequest request, ConstraintValidatorContext context) {
        if (request == null || request.getMinSalary() == null || request.getMaxSalary() == null) {
            return true;
        }
        return request.getMaxSalary().compareTo(request.getMinSalary()) >= 0;
    }
}
