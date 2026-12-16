/**
 * SAMPLE content for the client preview: facilities, meals and answers.
 * Go through every line with the hotel before launch and delete what is not true.
 */
export const FACILITIES = [
  ["Reception day and night", "Late trains are fine. Someone is at the desk to let you in."],
  ["Hot water", "Morning and evening in every bathroom, before the first darshan."],
  ["Power backup", "Lights and fans keep running when the mains go."],
  ["Car and bus parking", "Space for family cars, and for a tour bus by arrangement."],
  ["Lift to every floor", "Easier for parents and grandparents after a long day standing."],
  ["Station pick-up", "A car from Rampurhat Junction, booked in advance and paid to the driver."],
  ["Help with darshan", "The desk explains queues, puja timings and what to carry."],
  ["Luggage room", "Leave your bags after check-out and visit the temple once more."],
] as const;

export const MEALS = [
  ["Breakfast", "7:30 to 10 am", "Luchi and alur dom, toast, eggs, tea and coffee"],
  ["Lunch", "12:30 to 3 pm", "Rice thali with dal, two vegetables, fry, chutney and papad"],
  ["Evening tea", "4:30 to 6:30 pm", "Tea with muri, pakora or biscuits"],
  ["Dinner", "8 to 10:30 pm", "Roti or rice with seasonal vegetables, paneer or egg"],
] as const;

export const QUESTIONS_EXTRA = [
  ["Can we get an extra mattress?", "Yes, one for each room, if you ask in the note when you book. The desk will tell you the charge."],
  ["Is there pure vegetarian food?", "Yes. Vegetarian food is cooked separately and is always on the menu."],
  ["We are a group of 20. Can you take us?", "Yes. Book up to 5 rooms at a time here, or contact the hotel to hold a full floor."],
  ["Can we drive there?", "Yes, there is parking at the hotel. On Amavasya and festival days the roads near the temple may be closed to cars, so arrive early."],
] as const;

export const TWO_DAYS = [
  ["Day one, afternoon", "Arrive and settle in", "Reach Rampurhat by a morning train from Howrah or Sealdah, take an auto to Tarapith and check in."],
  ["Day one, evening", "Evening aarti", "Walk to the temple before six, stay for the aarti, then see Bamakhepa's ashram by the river."],
  ["Day two, early", "First darshan", "Join the queue before the doors open at about 5:30 am. Come back for breakfast and a rest."],
  ["Day two, late morning", "Birchandrapur or Nalhati", "Both are close enough to see and still catch an evening train home."],
] as const;
