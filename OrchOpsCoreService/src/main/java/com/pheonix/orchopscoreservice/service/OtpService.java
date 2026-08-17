package com.pheonix.orchopscoreservice.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {
    
    private final JavaMailSender mailSender;
    private final ConcurrentHashMap<String, String> otpStore = new ConcurrentHashMap<>();
    
    public OtpService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }
    
    public void generateAndSendOtp(String username, String email) {
        // String otp = String.format("%06d", new Random().nextInt(999999));
        String otp = "123456"; // Constant OTP for testing
        
        otpStore.put(username, otp);
        
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Your OrchOps Login OTP");
        message.setText("Your OTP for login is: " + otp + "\nIt is valid for this session.");
        
        // mailSender.send(message); // Commented out for testing
    }
    
    public boolean validateOtp(String username, String otp) {
        String storedOtp = otpStore.get(username);
        if (storedOtp != null && storedOtp.equals(otp)) {
            otpStore.remove(username); // One-time use
            return true;
        }
        return false;
    }
}
