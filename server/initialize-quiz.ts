import { storage } from "./storage";

export async function initializeCommunityServiceMatchQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "Community Service Match");
    
    if (existingQuiz) {
      console.log("Community Service Match Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "Community Service Match",
      description: "20 questions to find out what type of community service fits you best!",
      icon: "Heart",
      totalQuestions: 20,
      pointsAwarded: 100,
      serviceTypes: ["Animal Rescue", "Environment", "Helping People", "Community Building"],
    });

    console.log("Created Community Service Match Quiz:", quiz.id);

    // Create questions
    const questions = [
      {
        text: "You find a baby bird on the ground. What do you do?",
        options: [
          { text: "Call a wildlife rescue center", serviceType: "Animal Rescue" },
          { text: "Move it to safety carefully", serviceType: "Animal Rescue" },
          { text: "Tell a park ranger", serviceType: "Environment" },
          { text: "Leave it be, nature will handle it", serviceType: "Environment" }
        ]
      },
      {
        text: "A park near you is full of trash. What do you suggest?",
        options: [
          { text: "Organize a cleanup day", serviceType: "Environment" },
          { text: "Ask friends to help plant trees too", serviceType: "Environment" },
          { text: "Make posters to educate people", serviceType: "Community Building" },
          { text: "Talk to city leaders about better bins", serviceType: "Community Building" }
        ]
      },
      {
        text: "Your class wants to do a charity project. You pick:",
        options: [
          { text: "Raise money for a homeless shelter", serviceType: "Helping People" },
          { text: "Collect food for an animal shelter", serviceType: "Animal Rescue" },
          { text: "Plant a school garden", serviceType: "Environment" },
          { text: "Host a school festival to bring people together", serviceType: "Community Building" }
        ]
      },
      {
        text: "A stray dog follows you home. You:",
        options: [
          { text: "Give it food and water", serviceType: "Animal Rescue" },
          { text: "Post online to find its owner", serviceType: "Community Building" },
          { text: "Take it to the vet or shelter", serviceType: "Animal Rescue" },
          { text: "Make posters to put around town", serviceType: "Community Building" }
        ]
      },
      {
        text: "Your teacher asks for a kindness project idea. You say:",
        options: [
          { text: "Visit a nursing home to cheer people up", serviceType: "Helping People" },
          { text: "Start a recycling club", serviceType: "Environment" },
          { text: "Organize a food drive", serviceType: "Helping People" },
          { text: "Plan a block party", serviceType: "Community Building" }
        ]
      },
      {
        text: "On weekends, you prefer to:",
        options: [
          { text: "Walk shelter dogs", serviceType: "Animal Rescue" },
          { text: "Help clean up a beach", serviceType: "Environment" },
          { text: "Serve at a soup kitchen", serviceType: "Helping People" },
          { text: "Help with a school play", serviceType: "Community Building" }
        ]
      },
      {
        text: "Your friend is feeling lonely. You:",
        options: [
          { text: "Take them to volunteer together", serviceType: "Community Building" },
          { text: "Plan a fun picnic in the park", serviceType: "Environment" },
          { text: "Bring them cookies and talk", serviceType: "Helping People" },
          { text: "Show them cute animal videos", serviceType: "Animal Rescue" }
        ]
      },
      {
        text: "You want to help your neighborhood. You choose:",
        options: [
          { text: "A pet adoption day", serviceType: "Animal Rescue" },
          { text: "A park cleanup", serviceType: "Environment" },
          { text: "A fundraiser for families in need", serviceType: "Helping People" },
          { text: "A block party for neighbors", serviceType: "Community Building" }
        ]
      },
      {
        text: "You're making a poster for kindness. The theme is:",
        options: [
          { text: "Save the Earth", serviceType: "Environment" },
          { text: "Adopt, Don't Shop", serviceType: "Animal Rescue" },
          { text: "Help the Homeless", serviceType: "Helping People" },
          { text: "Love Your Neighbors", serviceType: "Community Building" }
        ]
      },
      {
        text: "You have $100 to donate. You give it to:",
        options: [
          { text: "An animal shelter", serviceType: "Animal Rescue" },
          { text: "An environmental group", serviceType: "Environment" },
          { text: "A homeless shelter", serviceType: "Helping People" },
          { text: "A local community center", serviceType: "Community Building" }
        ]
      },
      {
        text: "You want to spend summer volunteering. You pick:",
        options: [
          { text: "Wildlife sanctuary", serviceType: "Animal Rescue" },
          { text: "National park cleanup", serviceType: "Environment" },
          { text: "Food bank", serviceType: "Helping People" },
          { text: "Library reading club", serviceType: "Community Building" }
        ]
      },
      {
        text: "You hear about a fundraiser. You offer to:",
        options: [
          { text: "Bake cookies for a bake sale", serviceType: "Helping People" },
          { text: "Make posters and flyers", serviceType: "Community Building" },
          { text: "Do a recycling drive", serviceType: "Environment" },
          { text: "Bring pets to cheer people up", serviceType: "Animal Rescue" }
        ]
      },
      {
        text: "You want to start a club. It would focus on:",
        options: [
          { text: "Helping the environment", serviceType: "Environment" },
          { text: "Caring for animals", serviceType: "Animal Rescue" },
          { text: "Helping people in need", serviceType: "Helping People" },
          { text: "Bringing people together", serviceType: "Community Building" }
        ]
      },
      {
        text: "For a school project, you choose to study:",
        options: [
          { text: "Endangered species", serviceType: "Animal Rescue" },
          { text: "Global warming", serviceType: "Environment" },
          { text: "Homelessness", serviceType: "Helping People" },
          { text: "Diversity in your town", serviceType: "Community Building" }
        ]
      },
      {
        text: "You find a wallet with money. You:",
        options: [
          { text: "Find the owner right away", serviceType: "Helping People" },
          { text: "Take it to the police", serviceType: "Community Building" },
          { text: "Ask neighbors if they know whose it is", serviceType: "Community Building" },
          { text: "Donate the reward to charity", serviceType: "Helping People" }
        ]
      },
      {
        text: "You want to make your city better. You start with:",
        options: [
          { text: "More animal shelters", serviceType: "Animal Rescue" },
          { text: "More parks and trees", serviceType: "Environment" },
          { text: "More help for the homeless", serviceType: "Helping People" },
          { text: "More festivals and events", serviceType: "Community Building" }
        ]
      },
      {
        text: "You love activities that are:",
        options: [
          { text: "With animals", serviceType: "Animal Rescue" },
          { text: "Outdoors", serviceType: "Environment" },
          { text: "Helping people directly", serviceType: "Helping People" },
          { text: "Organizing and planning", serviceType: "Community Building" }
        ]
      },
      {
        text: "You want to be known as:",
        options: [
          { text: "Animal protector", serviceType: "Animal Rescue" },
          { text: "Planet saver", serviceType: "Environment" },
          { text: "People helper", serviceType: "Helping People" },
          { text: "Community leader", serviceType: "Community Building" }
        ]
      },
      {
        text: "The best way to celebrate kindness day is:",
        options: [
          { text: "Adopt-a-pet fair", serviceType: "Animal Rescue" },
          { text: "Plant-a-tree day", serviceType: "Environment" },
          { text: "Food drive for families", serviceType: "Helping People" },
          { text: "Neighborhood picnic", serviceType: "Community Building" }
        ]
      },
      {
        text: "You see a lonely kid at recess. You:",
        options: [
          { text: "Ask them to join your game", serviceType: "Community Building" },
          { text: "Give them a snack", serviceType: "Helping People" },
          { text: "Tell them about a park cleanup project", serviceType: "Environment" },
          { text: "Show them pictures of your pet", serviceType: "Animal Rescue" }
        ]
      }
    ];

    // Create questions in database
    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: questions[i].text,
        options: questions[i].options,
      });
    }

    console.log(`Created ${questions.length} questions for Community Service Match Quiz`);
  } catch (error) {
    console.error("Error initializing Community Service Match Quiz:", error);
  }
}

export async function initializeKindnessQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "How Kind You Are Quiz");
    
    if (existingQuiz) {
      console.log("Kindness Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "How Kind You Are Quiz",
      description: "20 questions to discover your kindness level and earn kindness points!",
      icon: "Heart",
      totalQuestions: 20,
      pointsAwarded: 75,
      serviceTypes: ["Extremely Kind", "Very Kind", "Kind", "Getting There"],
    });

    console.log("Created Kindness Quiz:", quiz.id);

    // Create the 10 base questions (will be repeated to make 20)
    const baseQuestions = [
      {
        text: "Your friend drops their books in the hallway. What do you do?",
        options: [
          { text: "Help pick them up", points: 10 },
          { text: "Tell a teacher", points: 5 },
          { text: "Keep walking", points: 0 },
          { text: "Laugh about it", points: 1 }
        ]
      },
      {
        text: "Someone new sits alone at lunch. You:",
        options: [
          { text: "Invite them to sit with you", points: 10 },
          { text: "Smile at them", points: 5 },
          { text: "Do nothing", points: 0 },
          { text: "Tell someone else to invite them", points: 3 }
        ]
      },
      {
        text: "A classmate is struggling in math. You:",
        options: [
          { text: "Offer to help them after school", points: 10 },
          { text: "Give them a few hints", points: 6 },
          { text: "Let the teacher handle it", points: 3 },
          { text: "Ignore it", points: 0 }
        ]
      },
      {
        text: "There's litter on the playground. You:",
        options: [
          { text: "Pick it up", points: 10 },
          { text: "Tell a teacher", points: 5 },
          { text: "Leave it", points: 0 },
          { text: "Point it out to friends", points: 2 }
        ]
      },
      {
        text: "Someone drops their lunch money. You:",
        options: [
          { text: "Return it to them", points: 10 },
          { text: "Give it to the office", points: 5 },
          { text: "Keep it", points: 0 },
          { text: "Tell someone else to return it", points: 3 }
        ]
      },
      {
        text: "Your teacher looks stressed. You:",
        options: [
          { text: "Say something kind", points: 10 },
          { text: "Help pass out papers", points: 5 },
          { text: "Stay quiet", points: 2 },
          { text: "Complain about homework", points: 0 }
        ]
      },
      {
        text: "You see a lonely neighbor kid. You:",
        options: [
          { text: "Invite them to play", points: 10 },
          { text: "Say hi", points: 5 },
          { text: "Do nothing", points: 0 },
          { text: "Laugh with friends", points: 1 }
        ]
      },
      {
        text: "A friend shares a big worry with you. You:",
        options: [
          { text: "Listen carefully", points: 10 },
          { text: "Say it'll be okay", points: 6 },
          { text: "Tell them to ignore it", points: 2 },
          { text: "Change the topic", points: 0 }
        ]
      },
      {
        text: "Someone makes a mistake in class. You:",
        options: [
          { text: "Encourage them", points: 10 },
          { text: "Stay quiet", points: 5 },
          { text: "Whisper about it", points: 2 },
          { text: "Laugh out loud", points: 0 }
        ]
      },
      {
        text: "You finish a test early. You:",
        options: [
          { text: "Work quietly", points: 10 },
          { text: "Wait patiently", points: 5 },
          { text: "Tap your pencil", points: 2 },
          { text: "Distract others", points: 0 }
        ]
      }
    ];

    // Create 20 questions by repeating the base 10 questions
    const allQuestions = [];
    for (let i = 0; i < 20; i++) {
      const baseQuestion = baseQuestions[i % 10];
      allQuestions.push({
        ...baseQuestion,
        questionNumber: i + 1
      });
    }

    // Create questions in database
    for (let i = 0; i < allQuestions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: allQuestions[i].text,
        options: allQuestions[i].options,
      });
    }

    console.log(`Created ${allQuestions.length} questions for Kindness Quiz`);
  } catch (error) {
    console.error("Error initializing Kindness Quiz:", error);
  }
}

export async function initializeAnimalQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "Animal Kindness Quiz");
    
    if (existingQuiz) {
      console.log("Animal Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "Animal Kindness Quiz",
      description: "10 questions about helping animals and discovering your compassion for our furry friends!",
      icon: "Paw",
      totalQuestions: 10,
      pointsAwarded: 50,
      serviceTypes: ["Animal Lover", "Animal Friend", "Animal Helper", "Getting Started"],
    });

    console.log("Created Animal Quiz:", quiz.id);

    // Create the 10 questions from the Python code
    const questions = [
      {
        text: "You see a stray dog in your neighborhood. What do you do?",
        options: [
          { text: "Call a local shelter", points: 10 },
          { text: "Give it food and water", points: 8 },
          { text: "Ignore it", points: 2 }
        ]
      },
      {
        text: "A bird is injured in your yard. What's your action?",
        options: [
          { text: "Take it to a vet or rescue center", points: 10 },
          { text: "Try to help it yourself", points: 6 },
          { text: "Do nothing", points: 1 }
        ]
      },
      {
        text: "How do you feel about adopting pets from shelters?",
        options: [
          { text: "I would love to adopt", points: 10 },
          { text: "Maybe someday", points: 5 },
          { text: "I prefer buying from breeders", points: 2 }
        ]
      },
      {
        text: "Someone is giving away free puppies online. What would you do?",
        options: [
          { text: "Share the post to help them find homes", points: 8 },
          { text: "Adopt one if possible", points: 10 },
          { text: "Ignore it", points: 3 }
        ]
      },
      {
        text: "Your neighbor's cat often wanders near traffic. What do you do?",
        options: [
          { text: "Tell your neighbor kindly", points: 8 },
          { text: "Try to bring the cat inside", points: 10 },
          { text: "Nothing, not my problem", points: 2 }
        ]
      },
      {
        text: "Would you volunteer at an animal shelter?",
        options: [
          { text: "Yes, absolutely", points: 10 },
          { text: "Maybe if I had time", points: 6 },
          { text: "No, not interested", points: 1 }
        ]
      },
      {
        text: "You find a lost dog tag with a phone number. What's next?",
        options: [
          { text: "Call the number right away", points: 10 },
          { text: "Wait to see if the dog shows up", points: 5 },
          { text: "Ignore it", points: 1 }
        ]
      },
      {
        text: "Someone is mistreating a pet. What would you do?",
        options: [
          { text: "Report to authorities", points: 10 },
          { text: "Confront them", points: 6 },
          { text: "Walk away", points: 1 }
        ]
      },
      {
        text: "Do you donate to animal charities?",
        options: [
          { text: "Yes, whenever I can", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      },
      {
        text: "If you had a free weekend, would you foster an animal?",
        options: [
          { text: "Definitely", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      }
    ];

    // Create questions in database
    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: questions[i].text,
        options: questions[i].options,
      });
    }

    console.log(`Created ${questions.length} questions for Animal Quiz`);
  } catch (error) {
    console.error("Error initializing Animal Quiz:", error);
  }
}

export async function initializeEnvironmentQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "Environment Kindness Quiz");
    
    if (existingQuiz) {
      console.log("Environment Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "Environment Kindness Quiz",
      description: "10 questions about helping the environment and protecting our planet!",
      icon: "Leaf",
      totalQuestions: 10,
      pointsAwarded: 50,
      serviceTypes: ["Eco Champion", "Green Friend", "Earth Helper", "Getting Started"],
    });

    console.log("Created Environment Quiz:", quiz.id);

    // Create the 10 questions from the Python code
    const questions = [
      {
        text: "You see trash on the sidewalk. What do you do?",
        options: [
          { text: "Pick it up and throw it away", points: 10 },
          { text: "Ignore it", points: 1 },
          { text: "Tell someone else to pick it up", points: 5 }
        ]
      },
      {
        text: "Do you recycle at home?",
        options: [
          { text: "Always", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      },
      {
        text: "How often do you turn off lights when leaving a room?",
        options: [
          { text: "Always", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Rarely", points: 1 }
        ]
      },
      {
        text: "Would you volunteer for a park cleanup?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you try to use less plastic?",
        options: [
          { text: "Yes, I use reusable bags and bottles", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you plant trees in your community?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you compost food scraps?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you bike or walk instead of driving if possible?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you support wildlife conservation programs?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "How often do you talk to friends about protecting nature?",
        options: [
          { text: "Often", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      }
    ];

    // Create questions in database
    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: questions[i].text,
        options: questions[i].options,
      });
    }

    console.log(`Created ${questions.length} questions for Environment Quiz`);
  } catch (error) {
    console.error("Error initializing Environment Quiz:", error);
  }
}

export async function initializeEducationQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "Education Kindness Quiz");
    
    if (existingQuiz) {
      console.log("Education Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "Education Kindness Quiz",
      description: "10 questions about helping others learn and supporting education!",
      icon: "Book",
      totalQuestions: 10,
      pointsAwarded: 50,
      serviceTypes: ["Education Champion", "Learning Helper", "Study Buddy", "Getting Started"],
    });

    console.log("Created Education Quiz:", quiz.id);

    // Create the 10 questions from the Python code
    const questions = [
      {
        text: "Would you help younger kids with homework?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you donate books to a library?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you join a school fundraiser?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you share school supplies with classmates?",
        options: [
          { text: "Always", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      },
      {
        text: "Would you volunteer at a reading program?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you help teach technology to older adults?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you donate old supplies to schools?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you help organize a book drive?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you read stories to younger kids?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you share study tips with friends?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      }
    ];

    // Create questions in database
    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: questions[i].text,
        options: questions[i].options,
      });
    }

    console.log(`Created ${questions.length} questions for Education Quiz`);
  } catch (error) {
    console.error("Error initializing Education Quiz:", error);
  }
}

export async function initializeHealthQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "Health Kindness Quiz");
    
    if (existingQuiz) {
      console.log("Health Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "Health Kindness Quiz",
      description: "10 questions about health, wellness, and caring for others' wellbeing!",
      icon: "Heart",
      totalQuestions: 10,
      pointsAwarded: 50,
      serviceTypes: ["Health Champion", "Wellness Helper", "Care Supporter", "Getting Started"],
    });

    console.log("Created Health Quiz:", quiz.id);

    // Create the 10 questions from the Python code
    const questions = [
      {
        text: "Would you donate blood?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you visit sick people in hospitals?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you share healthy snacks with friends?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you help in a health awareness event?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you support mental health programs?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you raise money for medical charities?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you talk to friends about healthy habits?",
        options: [
          { text: "Often", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      },
      {
        text: "Would you join a first aid training class?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you volunteer at a health fair?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you encourage exercise and sports?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      }
    ];

    // Create questions in database
    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: questions[i].text,
        options: questions[i].options,
      });
    }

    console.log(`Created ${questions.length} questions for Health Quiz`);
  } catch (error) {
    console.error("Error initializing Health Quiz:", error);
  }
}

export async function initializeHelpingPeopleQuiz() {
  try {
    // Check if quiz already exists
    const existingQuizzes = await storage.getQuizzes();
    const existingQuiz = existingQuizzes.find(q => q.name === "Helping People Kindness Quiz");
    
    if (existingQuiz) {
      console.log("Helping People Quiz already exists");
      return;
    }

    // Create the quiz
    const quiz = await storage.createQuiz({
      name: "Helping People Kindness Quiz",
      description: "10 questions about helping people in need and making a difference in others' lives!",
      icon: "Users",
      totalQuestions: 10,
      pointsAwarded: 50,
      serviceTypes: ["People Helper Champion", "Community Helper", "Kind Supporter", "Getting Started"],
    });

    console.log("Created Helping People Quiz:", quiz.id);

    // Create the 10 questions from the Python code
    const questions = [
      {
        text: "Would you help carry groceries for someone?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you donate clothes to charity?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you hold doors open for people?",
        options: [
          { text: "Always", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      },
      {
        text: "Would you help an elderly neighbor with chores?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you share snacks with classmates?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you help someone carry heavy bags?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you help new kids at school make friends?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Would you volunteer at a homeless shelter?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      },
      {
        text: "Do you listen to friends when they have problems?",
        options: [
          { text: "Always", points: 10 },
          { text: "Sometimes", points: 5 },
          { text: "Never", points: 1 }
        ]
      },
      {
        text: "Would you help organize a charity fundraiser?",
        options: [
          { text: "Yes", points: 10 },
          { text: "Maybe", points: 5 },
          { text: "No", points: 1 }
        ]
      }
    ];

    // Create questions in database
    for (let i = 0; i < questions.length; i++) {
      await storage.createQuizQuestion({
        quizId: quiz.id,
        questionNumber: i + 1,
        questionText: questions[i].text,
        options: questions[i].options,
      });
    }

    console.log(`Created ${questions.length} questions for Helping People Quiz`);
  } catch (error) {
    console.error("Error initializing Helping People Quiz:", error);
  }
}

export async function initializeAllQuizzes() {
  await initializeCommunityServiceMatchQuiz();
  await initializeKindnessQuiz();
  await initializeAnimalQuiz();
  await initializeEnvironmentQuiz();
  await initializeEducationQuiz();
  await initializeHealthQuiz();
  await initializeHelpingPeopleQuiz();
}