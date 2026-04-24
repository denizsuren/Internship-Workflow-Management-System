package com.eternia.iwmsBackend.user;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserManagementController {

    private final UserManagementService userManagementService;

    public UserManagementController(UserManagementService userManagementService) {
        this.userManagementService = userManagementService;
    }

    @GetMapping
    public List<UserManagementResponse> getAllUsers() {
        return userManagementService.getAllUsers();
    }

    @PostMapping
    public UserManagementResponse createUser(@RequestBody UserManagementRequest request) {
        return userManagementService.createUser(request);
    }

    @PutMapping("/{id}")
    public UserManagementResponse updateUser(@PathVariable Long id,
                                             @RequestBody UserManagementRequest request) {
        return userManagementService.updateUser(id, request);
    }

    @PostMapping("/{id}/toggle-active")
    public UserManagementResponse toggleActive(@PathVariable Long id) {
        return userManagementService.toggleActive(id);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userManagementService.deleteUser(id);
    }
}