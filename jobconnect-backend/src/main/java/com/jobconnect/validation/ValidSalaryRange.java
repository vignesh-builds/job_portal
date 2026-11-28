package com.jobconnect.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = SalaryRangeValidator.class)
@Target({ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidSalaryRange {
    String message() default "Maximum salary must be greater than or equal to minimum salary";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
