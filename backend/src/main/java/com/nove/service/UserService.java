package com.nove.service;

import com.nove.dto.common.AddressDto;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.request.*;
import com.nove.dto.response.*;
import com.nove.entity.Address;
import com.nove.entity.User;
import com.nove.entity.enums.Role;
import com.nove.entity.enums.UserStatus;
import com.nove.exception.BusinessException;
import com.nove.repository.AddressRepository;
import com.nove.repository.UserRepository;
import com.nove.security.JwtUtil;
import com.nove.security.SecurityUser;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private AuthenticationManager authenticationManager;

    public UserService(
            UserRepository userRepository,
            AddressRepository addressRepository,
            PasswordEncoder passwordEncoder,
            JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Autowired
    public void setAuthenticationManager(@Lazy AuthenticationManager authenticationManager) {
        this.authenticationManager = authenticationManager;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
        return new SecurityUser(user);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .role(Role.CUSTOMER)
                .status(UserStatus.ACTIVE)
                .emailVerified(false)
                .build();

        user = userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());

        return AuthResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole())
                .accessToken(token)
                .expiresIn(86400000L)
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        SecurityUser securityUser = (SecurityUser) authentication.getPrincipal();
        User user = securityUser.getUser();

        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());

        return AuthResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole())
                .accessToken(token)
                .expiresIn(86400000L)
                .build();
    }

    public UserResponse getCurrentUser() {
        User user = getCurrentUserEntity();
        return convertToUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        User user = getCurrentUserEntity();
        
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getAvatarUrl() != null) user.setAvatarUrl(request.getAvatarUrl());

        user = userRepository.save(user);
        return convertToUserResponse(user);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        User user = getCurrentUserEntity();

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        changePassword(request);
    }

    public PagedResponse<CustomerSummaryResponse> getAllCustomers(int page, int size) {
        Page<User> userPage = userRepository.findByRole(Role.CUSTOMER, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        
        List<CustomerSummaryResponse> content = userPage.getContent().stream()
                .map(this::convertToCustomerSummary)
                .toList();

        return PagedResponse.of(userPage, content);
    }

    public PagedResponse<CustomerSummaryResponse> getAllCustomers(String status, String search, org.springframework.data.domain.Pageable pageable) {
        // TODO: Implement filtering
        return getAllCustomers(pageable.getPageNumber(), pageable.getPageSize());
    }

    public CustomerDetailResponse getCustomerById(Long customerId) {
        User user = userRepository.findByIdAndRole(customerId, Role.CUSTOMER)
                .orElseThrow(() -> new BusinessException("Customer not found"));
        
        return CustomerDetailResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .status(user.getStatus().name())
                .emailVerified(user.isEmailVerified())
                .lastLoginAt(user.getLastLoginAt())
                .createdAt(user.getCreatedAt())
                .totalOrders(0)
                .totalSpent("0.00")
                .build();
    }

    @Transactional
    public CustomerDetailResponse blockCustomer(Long customerId, BlockCustomerRequest request) {
        User user = userRepository.findByIdAndRole(customerId, Role.CUSTOMER)
                .orElseThrow(() -> new BusinessException("Customer not found"));
        
        user.setStatus(UserStatus.SUSPENDED);
        user.setStatusReason(request.getReason());
        userRepository.save(user);

        return getCustomerById(customerId);
    }

    @Transactional
    public CustomerDetailResponse unblockCustomer(Long customerId) {
        User user = userRepository.findByIdAndRole(customerId, Role.CUSTOMER)
                .orElseThrow(() -> new BusinessException("Customer not found"));
        
        user.setStatus(UserStatus.ACTIVE);
        user.setStatusReason(null);
        userRepository.save(user);

        return getCustomerById(customerId);
    }

    @Transactional
    public AddressDto addAddress(AddressRequest request) {
        User user = getCurrentUserEntity();

        Address address = Address.builder()
                .user(user)
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .addressLine1(request.getAddressLine1())
                .addressLine2(request.getAddressLine2())
                .city(request.getCity())
                .state(request.getState())
                .postalCode(request.getPostalCode())
                .country(request.getCountry())
                .isDefault(request.isDefault())
                .build();

        if (address.isDefault()) {
            addressRepository.findByUserAndIsDefaultTrue(user)
                    .ifPresent(existing -> {
                        existing.setDefault(false);
                        addressRepository.save(existing);
                    });
        }

        address = addressRepository.save(address);
        return convertToAddressDto(address);
    }

    public List<AddressDto> getMyAddresses() {
        User user = getCurrentUserEntity();
        return addressRepository.findByUser(user).stream()
                .map(this::convertToAddressDto)
                .toList();
    }

    private User getCurrentUserEntity() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BusinessException("User not authenticated");
        }
        
        SecurityUser securityUser = (SecurityUser) authentication.getPrincipal();
        return userRepository.findById(securityUser.getUserId())
                .orElseThrow(() -> new BusinessException("User not found"));
    }

    private UserResponse convertToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .status(user.getStatus())
                .emailVerified(user.isEmailVerified())
                .build();
    }

    private CustomerSummaryResponse convertToCustomerSummary(User user) {
        return CustomerSummaryResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .status(user.getStatus().name())
                .createdAt(user.getCreatedAt())
                .totalOrders(0)
                .build();
    }

    private AddressDto convertToAddressDto(Address address) {
        return AddressDto.builder()
                .id(address.getId())
                .fullName(address.getFullName())
                .phone(address.getPhone())
                .addressLine1(address.getAddressLine1())
                .addressLine2(address.getAddressLine2())
                .city(address.getCity())
                .state(address.getState())
                .postalCode(address.getPostalCode())
                .country(address.getCountry())
                .isDefault(address.isDefault())
                .build();
    }
}
