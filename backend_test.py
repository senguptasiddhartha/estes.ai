import requests
import json
import base64
import os
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont

# Base URL from environment variable
BASE_URL = 'https://instant-notes-ai.preview.emergentagent.com'
API_BASE_URL = f'{BASE_URL}/api'

def create_test_image():
    """Create a simple test image with readable text for OCR testing"""
    # Create a white image with text
    img = Image.new('RGB', (400, 200), color='white')
    draw = ImageDraw.Draw(img)
    
    # Add some text
    text = "Photosynthesis\n\nPhotosynthesis is the process by which plants make their own food using sunlight, water, and carbon dioxide.\n\nKey components:\n- Sunlight\n- Water (H2O)\n- Carbon dioxide (CO2)\n- Chlorophyll"
    
    try:
        # Try to use a default font
        font = ImageFont.load_default()
    except:
        font = None
    
    # Draw text on image
    draw.multiline_text((10, 10), text, fill='black', font=font)
    
    # Convert to base64
    buffered = BytesIO()
    img.save(buffered, format="JPEG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    
    return img_str

def test_authentication():
    """Test user authentication endpoints"""
    print("\\n=== TESTING AUTHENTICATION ===")
    
    # Test Login
    print("Testing POST /api/auth/login...")
    try:
        login_response = requests.post(f'{API_BASE_URL}/auth/login', 
                                      json={"email": "testuser@example.com", "password": "test123"},
                                      timeout=30)
        print(f"Login Status Code: {login_response.status_code}")
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            print(f"✅ Login successful: {json.dumps(login_data, indent=2)}")
            user_id = login_data.get('user', {}).get('userId')
            token = login_data.get('token')
            print(f"User ID: {user_id}")
            return user_id, token
        else:
            print(f"❌ Login failed: {login_response.text}")
            return None, None
            
    except Exception as e:
        print(f"❌ Login error: {str(e)}")
        return None, None

def test_signup():
    """Test user signup endpoint"""
    print("\\nTesting POST /api/auth/signup...")
    try:
        signup_response = requests.post(f'{API_BASE_URL}/auth/signup',
                                       json={"email": f"newuser{os.urandom(4).hex()}@example.com", 
                                            "password": "newpass123", 
                                            "name": "New Test User"},
                                       timeout=30)
        print(f"Signup Status Code: {signup_response.status_code}")
        
        if signup_response.status_code == 200:
            signup_data = signup_response.json()
            print(f"✅ Signup successful: {json.dumps(signup_data, indent=2)}")
            return True
        else:
            print(f"❌ Signup failed: {signup_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Signup error: {str(e)}")
        return False

def test_user_profile(user_id):
    """Test user profile endpoint"""
    print("\\n=== TESTING USER PROFILE ===")
    print(f"Testing GET /api/users/me?userId={user_id}...")
    try:
        profile_response = requests.get(f'{API_BASE_URL}/users/me?userId={user_id}', timeout=30)
        print(f"Profile Status Code: {profile_response.status_code}")
        
        if profile_response.status_code == 200:
            profile_data = profile_response.json()
            print(f"✅ Profile retrieved: {json.dumps(profile_data, indent=2)}")
            return True
        else:
            print(f"❌ Profile retrieval failed: {profile_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Profile error: {str(e)}")
        return False

def test_text_extraction():
    """Test text extraction endpoints"""
    print("\\n=== TESTING TEXT EXTRACTION ===")
    
    # Test with plain text
    print("Testing text extraction with plain text...")
    try:
        text_response = requests.post(f'{API_BASE_URL}/extract-text',
                                     json={"type": "text", 
                                          "text": "Sample study material about photosynthesis and cellular respiration in plants."},
                                     timeout=30)
        print(f"Text extraction Status Code: {text_response.status_code}")
        
        if text_response.status_code == 200:
            text_data = text_response.json()
            print(f"✅ Text extraction successful: {text_data.get('extractedText', '')[:100]}...")
            extracted_text = text_data.get('extractedText', '')
        else:
            print(f"❌ Text extraction failed: {text_response.text}")
            return False, None
            
    except Exception as e:
        print(f"❌ Text extraction error: {str(e)}")
        return False, None
    
    # Test with image OCR
    print("\\nTesting OCR with image...")
    try:
        test_image_base64 = create_test_image()
        ocr_response = requests.post(f'{API_BASE_URL}/extract-text',
                                    json={"type": "image", 
                                         "imageBase64": test_image_base64},
                                    timeout=45)
        print(f"OCR Status Code: {ocr_response.status_code}")
        
        if ocr_response.status_code == 200:
            ocr_data = ocr_response.json()
            ocr_text = ocr_data.get('extractedText', '')
            print(f"✅ OCR successful: {ocr_text[:200]}...")
            return True, extracted_text
        else:
            print(f"❌ OCR failed: {ocr_response.text}")
            return False, extracted_text
            
    except Exception as e:
        print(f"❌ OCR error: {str(e)}")
        return False, extracted_text

def test_ai_content_generation(user_id):
    """Test AI content generation endpoint"""
    print("\\n=== TESTING AI CONTENT GENERATION ===")
    
    sample_text = "Photosynthesis is the process by which plants and other organisms use sunlight to synthesize foods from carbon dioxide and water. It generally involves the green pigment chlorophyll and generates oxygen as a byproduct. The equation for photosynthesis is: 6CO2 + 6H2O + light energy → C6H12O6 + 6O2"
    
    # Test generating all content
    print("Testing content generation (type: all)...")
    try:
        content_response = requests.post(f'{API_BASE_URL}/generate-content',
                                        json={"text": sample_text, 
                                             "type": "all", 
                                             "userId": user_id},
                                        timeout=60)
        print(f"Content generation Status Code: {content_response.status_code}")
        
        if content_response.status_code == 200:
            content_data = content_response.json()
            print(f"✅ Content generation successful!")
            
            # Check summary
            if 'summary' in content_data:
                print(f"Summary: {content_data['summary'][:100]}...")
            
            # Check flashcards
            if 'flashcards' in content_data:
                flashcards = content_data['flashcards']
                print(f"Flashcards count: {len(flashcards)}")
                if flashcards:
                    print(f"First flashcard: Q: {flashcards[0].get('question', '')[:50]}...")
            
            # Check quiz
            if 'quiz' in content_data:
                quiz = content_data['quiz']
                mcqs = quiz.get('mcqs', [])
                fill_blanks = quiz.get('fillBlanks', [])
                print(f"MCQs count: {len(mcqs)}")
                print(f"Fill blanks count: {len(fill_blanks)}")
                
            return True, content_data
        else:
            print(f"❌ Content generation failed: {content_response.text}")
            return False, None
            
    except Exception as e:
        print(f"❌ Content generation error: {str(e)}")
        return False, None
    
    # Test individual content types
    print("\\nTesting individual content types...")
    for content_type in ['summary', 'flashcards', 'quiz']:
        try:
            print(f"Testing {content_type} generation...")
            individual_response = requests.post(f'{API_BASE_URL}/generate-content',
                                              json={"text": sample_text, 
                                                   "type": content_type, 
                                                   "userId": user_id},
                                              timeout=45)
            if individual_response.status_code == 200:
                print(f"✅ {content_type} generation successful")
            else:
                print(f"❌ {content_type} generation failed: {individual_response.text}")
        except Exception as e:
            print(f"❌ {content_type} generation error: {str(e)}")

def test_study_sets_management(user_id, content_data):
    """Test study sets CRUD operations"""
    print("\\n=== TESTING STUDY SETS MANAGEMENT ===")
    
    if not content_data:
        print("❌ No content data available for study set creation")
        return False
    
    # Create study set
    print("Testing POST /api/study-sets...")
    try:
        study_set_data = {
            "userId": user_id,
            "title": "Biology Test Study Set",
            "content": content_data,
            "originalText": "Sample study material about photosynthesis"
        }
        
        create_response = requests.post(f'{API_BASE_URL}/study-sets',
                                       json=study_set_data,
                                       timeout=30)
        print(f"Study set creation Status Code: {create_response.status_code}")
        
        if create_response.status_code == 200:
            created_study_set = create_response.json()
            print(f"✅ Study set created: {created_study_set.get('studySet', {}).get('id')}")
            study_set_id = created_study_set.get('studySet', {}).get('id')
        else:
            print(f"❌ Study set creation failed: {create_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Study set creation error: {str(e)}")
        return False
    
    # Get all study sets
    print(f"\\nTesting GET /api/study-sets?userId={user_id}...")
    try:
        get_all_response = requests.get(f'{API_BASE_URL}/study-sets?userId={user_id}', timeout=30)
        print(f"Get all study sets Status Code: {get_all_response.status_code}")
        
        if get_all_response.status_code == 200:
            all_sets_data = get_all_response.json()
            study_sets = all_sets_data.get('studySets', [])
            print(f"✅ Retrieved {len(study_sets)} study sets")
        else:
            print(f"❌ Get all study sets failed: {get_all_response.text}")
            
    except Exception as e:
        print(f"❌ Get all study sets error: {str(e)}")
    
    # Get specific study set
    if study_set_id:
        print(f"\\nTesting GET /api/study-sets/{study_set_id}...")
        try:
            get_one_response = requests.get(f'{API_BASE_URL}/study-sets/{study_set_id}', timeout=30)
            print(f"Get study set Status Code: {get_one_response.status_code}")
            
            if get_one_response.status_code == 200:
                one_set_data = get_one_response.json()
                print(f"✅ Retrieved specific study set: {one_set_data.get('studySet', {}).get('title')}")
            else:
                print(f"❌ Get study set failed: {get_one_response.text}")
                
        except Exception as e:
            print(f"❌ Get study set error: {str(e)}")
        
        # Delete study set
        print(f"\\nTesting DELETE /api/study-sets/{study_set_id}?userId={user_id}...")
        try:
            delete_response = requests.delete(f'{API_BASE_URL}/study-sets/{study_set_id}?userId={user_id}', timeout=30)
            print(f"Delete study set Status Code: {delete_response.status_code}")
            
            if delete_response.status_code == 200:
                print(f"✅ Study set deleted successfully")
            else:
                print(f"❌ Delete study set failed: {delete_response.text}")
                
        except Exception as e:
            print(f"❌ Delete study set error: {str(e)}")
    
    return True

def test_quiz_results(user_id):
    """Test quiz result submission"""
    print("\\n=== TESTING QUIZ RESULTS ===")
    print("Testing POST /api/quiz-result...")
    
    try:
        quiz_result_data = {
            "userId": user_id,
            "score": 8,
            "total": 10
        }
        
        quiz_response = requests.post(f'{API_BASE_URL}/quiz-result',
                                     json=quiz_result_data,
                                     timeout=30)
        print(f"Quiz result Status Code: {quiz_response.status_code}")
        
        if quiz_response.status_code == 200:
            result_data = quiz_response.json()
            print(f"✅ Quiz result saved: {result_data}")
            return True
        else:
            print(f"❌ Quiz result submission failed: {quiz_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Quiz result error: {str(e)}")
        return False

def main():
    """Main test function"""
    print("🚀 Starting Estes AI Backend API Tests...")
    print(f"Testing against: {API_BASE_URL}")
    
    results = {
        'auth_login': False,
        'auth_signup': False,
        'user_profile': False,
        'text_extraction': False,
        'ai_content_generation': False,
        'study_sets_management': False,
        'quiz_results': False
    }
    
    # Test Authentication
    user_id, token = test_authentication()
    if user_id and token:
        results['auth_login'] = True
    
    # Test Signup
    if test_signup():
        results['auth_signup'] = True
    
    if user_id:
        # Test User Profile
        if test_user_profile(user_id):
            results['user_profile'] = True
        
        # Test Text Extraction
        text_success, extracted_text = test_text_extraction()
        if text_success:
            results['text_extraction'] = True
        
        # Test AI Content Generation
        content_success, content_data = test_ai_content_generation(user_id)
        if content_success:
            results['ai_content_generation'] = True
        
        # Test Study Sets Management
        if test_study_sets_management(user_id, content_data):
            results['study_sets_management'] = True
        
        # Test Quiz Results
        if test_quiz_results(user_id):
            results['quiz_results'] = True
    
    # Print summary
    print("\\n" + "="*50)
    print("📊 TEST RESULTS SUMMARY")
    print("="*50)
    
    for test_name, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
    
    total_tests = len(results)
    passed_tests = sum(results.values())
    print(f"\\nOverall: {passed_tests}/{total_tests} tests passed ({(passed_tests/total_tests)*100:.1f}%)")
    
    if passed_tests == total_tests:
        print("🎉 All tests passed!")
    else:
        print("⚠️  Some tests failed. Check the logs above for details.")

if __name__ == "__main__":
    main()