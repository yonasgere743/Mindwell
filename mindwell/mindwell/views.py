from django.shortcuts import render

from django.shortcuts import render

def home(request):
    return render(request, 'login\index.html')

def dashboard(request):
    return render(request, 'dashboard.html')

def assistant(request):
    return render(request, 'assistant.html')

def resources(request):
    return render(request, 'resources.html')

def wellness(request):
    return render(request, 'wellness.html')

def about(request):
    return render(request, 'about.html')

def login(request):
    return render(request, 'login.html')