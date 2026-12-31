const lines = {
  empty: ["Are we paying with imagination?", "An invisible amount!"],
  invalid: ["Math has left the chat.", "My paws can’t count that."],
  zero: ["Wow. Such a generous transaction.", "A perfectly round zero."],
  category: ["Where did the money go, human?", "Which little box is this for?"],
  over: [
    "We need to have a little meeting.",
    "We’ve crossed the budget whiskers.",
  ],
  warning: ["The budget is getting snug.", "Approaching the edge of the box!"],
  Income: ["WE ARE RICH… temporarily.", "I hear the treat jar filling!"],
  Expense: ["Noted with my finest paw.", "Receipt safely tucked away."],
  food: ["The kitchen misses you.", "Another snack adventure!"],
  goal: ["Financial genius detected!", "Goal reached. Cue the confetti!"],
  deleted: ["Evidence successfully removed.", "I saw nothing."],
  edited: ["Fresh ink on the books.", "Fixed it with my paws."],
};
export function quip(event: keyof typeof lines) {
  const options = lines[event];
  return options[Math.floor(Math.random() * options.length)];
}
