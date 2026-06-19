package com.example.karma.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;
    private final CorsConfig corsConfig;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfig.corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/especialistas/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/servicios").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/bloques/especialista/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/roles").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/lookup/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/usuarios/*/foto").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/util/**").permitAll()
                .requestMatchers("/actuator/**").permitAll()

                .requestMatchers(HttpMethod.POST, "/api/auth/register/especialista").hasRole("ADMIN")
                .requestMatchers("/api/usuarios/**").hasAnyRole("ADMIN", "PACIENTE", "ESPECIALISTA")
                .requestMatchers(HttpMethod.POST, "/api/servicios").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/servicios/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/servicios/**").hasRole("ADMIN")
                .requestMatchers("/api/dashboard/admin/**").hasRole("ADMIN")

                .requestMatchers(HttpMethod.POST, "/api/bloques/**").hasRole("ESPECIALISTA")
                .requestMatchers(HttpMethod.PUT, "/api/bloques/**").hasRole("ESPECIALISTA")
                .requestMatchers(HttpMethod.DELETE, "/api/bloques/**").hasRole("ESPECIALISTA")
                .requestMatchers("/api/bloques/mis-bloques").hasRole("ESPECIALISTA")
                .requestMatchers("/api/sesiones/mis-pacientes").hasRole("ESPECIALISTA")
                .requestMatchers("/api/dashboard/especialista/**").hasAnyRole("ESPECIALISTA", "ADMIN")

                .requestMatchers(HttpMethod.POST, "/api/sesiones").hasRole("PACIENTE")
                .requestMatchers("/api/sesiones/mis-sesiones").hasRole("PACIENTE")

                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
