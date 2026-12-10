from app.services.recommendation_service import get_recommendations

student = {
    "subject": "Computer Science",
    "topic": "Python Functions",
    "level": "Beginner",
    "preferred_formats": ["Videos"],
    "goal": "Understand concepts",
    "study_time": "30 min",
}

for r in get_recommendations(student):
    print(f"Step {r['step']} ({r['stage']}): {r['title']}")