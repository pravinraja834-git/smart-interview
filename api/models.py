from django.db import models
from django.contrib.auth.models import User

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    skills = models.TextField(blank=True)
    resume_path = models.FileField(upload_to='resumes/', null=True, blank=True)
    job_preference = models.CharField(max_length=255, blank=True)
    points = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    preferred_language = models.CharField(max_length=10, default='en')

    def __str__(self):
        return self.user.username

class InterviewSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    date_taken = models.DateTimeField(auto_now_add=True)
    overall_score = models.IntegerField()
    feedback = models.TextField()
    
    # Advanced Metrics
    typing_speed = models.IntegerField(default=0) # WPM
    tone_analysis = models.CharField(max_length=100, blank=True) # e.g., 'Confident'
    replay_data = models.JSONField(null=True, blank=True) # Store transcript/timing
    heatmap_data = models.JSONField(null=True, blank=True) # Performance metrics over the session

    def __str__(self):
        return f"{self.user.username} - {self.date_taken}"

class Question(models.Model):
    DIFFICULTY_CHOICES = [
        ('Easy', 'Easy'),
        ('Medium', 'Medium'),
        ('Hard', 'Hard'),
    ]
    text = models.TextField()
    category = models.CharField(max_length=100)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES)

class StudyPlan(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    topic = models.CharField(max_length=255)
    resources = models.TextField() # Markdown links
    completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Study Plan for {self.user.username}: {self.topic}"
