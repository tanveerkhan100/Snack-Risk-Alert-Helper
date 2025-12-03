import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("female");
  const [snacksPerDay, setSnacksPerDay] = useState("");
  const [snackQuality, setSnackQuality] = useState("mixed");
  const [nightSnacking, setNightSnacking] = useState("sometimes");
  const [emotionalSnacking, setEmotionalSnacking] = useState("sometimes");
  const [portionSize, setPortionSize] = useState("medium");
  const [drinkType, setDrinkType] = useState("water");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const inputBase =
    "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const ageNum = Number(age);
    const snacksNum = Number(snacksPerDay);

    if (!ageNum || ageNum < 16) {
      setError("Please enter a valid age (16+).");
      return;
    }

    if (!snacksNum || snacksNum < 0 || snacksNum > 10) {
      setError("Please enter a realistic number of snacks per day (0–10).");
      return;
    }

    const score = calculateRiskScore({
      snacksPerDay: snacksNum,
      snackQuality,
      nightSnacking,
      emotionalSnacking,
      portionSize,
      drinkType,
    });

    const zone = classifyRisk(score);
    const interpretation = interpretRisk(zone);
    const triggers = buildTriggerSummary({
      snacksPerDay: snacksNum,
      snackQuality,
      nightSnacking,
      emotionalSnacking,
      portionSize,
      drinkType,
    });
    const tips = buildTips(zone, {
      snackQuality,
      nightSnacking,
      emotionalSnacking,
      portionSize,
      drinkType,
    });

    setResult({
      score,
      zone,
      interpretation,
      triggers,
      tips,
      inputs: {
        age: ageNum,
        sex,
        snacksPerDay: snacksNum,
        snackQuality,
        nightSnacking,
        emotionalSnacking,
        portionSize,
        drinkType,
      },
    });
  };

  const calculateRiskScore = ({
    snacksPerDay,
    snackQuality,
    nightSnacking,
    emotionalSnacking,
    portionSize,
    drinkType,
  }) => {
    let score = 0;

    // Base on frequency
    if (snacksPerDay === 0) score += 0;
    else if (snacksPerDay === 1) score += 2;
    else if (snacksPerDay === 2) score += 4;
    else if (snacksPerDay >= 3 && snacksPerDay <= 4) score += 6;
    else score += 8; // 5+ snacks

    // Snack quality
    if (snackQuality === "mostlyWhole") score += 0;
    else if (snackQuality === "mixed") score += 3;
    else score += 6; // mostlyUltra

    // Night snacking
    if (nightSnacking === "never") score += 0;
    else if (nightSnacking === "sometimes") score += 3;
    else score += 6; // often

    // Emotional snacking
    if (emotionalSnacking === "rare") score += 0;
    else if (emotionalSnacking === "sometimes") score += 4;
    else score += 7; // often

    // Portion size
    if (portionSize === "small") score += 1;
    else if (portionSize === "medium") score += 3;
    else score += 6; // large

    // Drink type
    if (drinkType === "water") score += 0;
    else if (drinkType === "lowSugar") score += 2;
    else score += 5; // sugary

    // Theoretical max ~38; clamp 0–40
    return Math.max(0, Math.min(score, 40));
  };

  const classifyRisk = (score) => {
    if (score <= 8) {
      return {
        level: "low",
        label: "Lower Snack Risk",
        description:
          "Your current snacking pattern seems relatively low-risk in terms of overeating, blood sugar swings, and habit momentum.",
      };
    }
    if (score <= 16) {
      return {
        level: "moderate",
        label: "Moderate Snack Risk",
        description:
          "There are a few elements that could nudge you toward more snacking than you intend or make it harder to hit your nutrition goals.",
      };
    }
    if (score <= 26) {
      return {
        level: "high",
        label: "High Snack Risk",
        description:
          "Several risk factors are present—like frequency, ultra-processed options, larger portions, or emotional triggers.",
      };
    }
    return {
      level: "veryHigh",
      label: "Very High Snack Risk",
      description:
        "Your answers suggest a strong pull toward high-risk snacking patterns that may easily override intentional eating plans.",
    };
  };

  const interpretRisk = (zone) => {
    switch (zone.level) {
      case "low":
        return (
          "Your snacking setup looks fairly intentional and supportive. " +
          "That doesn’t mean it’s perfect, but it’s less likely to undermine your overall nutrition and energy on most days."
        );
      case "moderate":
        return (
          "You’re in a middle zone where snacking can be helpful but may sometimes slide into autopilot—" +
          "especially around certain times of day or emotional states. A few small guardrails can make a big difference."
        );
      case "high":
        return (
          "Your pattern includes several common ‘snack traps’: ultra-processed foods, emotional cues, night snacking, " +
          "or multiple large snacks. These can quietly drive up calories and make hunger/cravings feel more chaotic."
        );
      case "veryHigh":
        return (
          "You’ve ticked a lot of the boxes associated with hard-to-control snacking. This tool can’t diagnose or judge, " +
          "but it does suggest that working on snack structure and environment could be especially impactful for you."
        );
      default:
        return "";
    }
  };

  const buildTriggerSummary = ({
    snacksPerDay,
    snackQuality,
    nightSnacking,
    emotionalSnacking,
    portionSize,
    drinkType,
  }) => {
    const parts = [];

    // Frequency
    if (snacksPerDay === 0) {
      parts.push("You don’t currently snack most days.");
    } else if (snacksPerDay === 1) {
      parts.push("You typically have about one snack per day.");
    } else if (snacksPerDay <= 3) {
      parts.push(`You typically have around ${snacksPerDay} snacks per day.`);
    } else {
      parts.push(
        `You report ${snacksPerDay} snack occasions per day, which is on the higher side.`
      );
    }

    // Quality
    if (snackQuality === "mostlyWhole") {
      parts.push("Most of your snacks are more whole-food based (fruit, yogurt, nuts, etc.).");
    } else if (snackQuality === "mixed") {
      parts.push("You have a mix of whole-food snacks and ultra-processed options.");
    } else {
      parts.push(
        "Many of your snacks are ultra-processed (crisps/chips, sweets, packaged treats, etc.)."
      );
    }

    // Night snacking
    if (nightSnacking === "never") {
      parts.push("You rarely snack late at night.");
    } else if (nightSnacking === "sometimes") {
      parts.push("You sometimes snack in the late evening or close to bedtime.");
    } else {
      parts.push("You often snack in the late evening or close to bedtime.");
    }

    // Emotional snacking
    if (emotionalSnacking === "often") {
      parts.push("You often snack in response to emotions like stress, boredom, or sadness.");
    } else if (emotionalSnacking === "sometimes") {
      parts.push("You sometimes snack when bored, stressed, or emotional.");
    } else {
      parts.push("You rarely identify emotions as a driver for snacking.");
    }

    // Portion size
    if (portionSize === "small") {
      parts.push("Snack portions are usually small and contained.");
    } else if (portionSize === "medium") {
      parts.push("Snack portions are moderate, but may still add up over the day.");
    } else {
      parts.push("Snack portions are often on the larger side (e.g., full bags, big bowls).");
    }

    // Drinks
    if (drinkType === "water") {
      parts.push("You usually pair snacks with water or unsweetened drinks.");
    } else if (drinkType === "lowSugar") {
      parts.push("You sometimes add low/no-calorie flavored drinks or light sweeteners.");
    } else {
      parts.push("You often pair snacks with sugary drinks or sweetened coffees/teas.");
    }

    return parts.join(" ");
  };

  const buildTips = (zone, { snackQuality, nightSnacking, emotionalSnacking, portionSize, drinkType }) => {
    const tips = [];

    // Quality swaps
    if (snackQuality === "mostlyUltra" || zone.level === "high" || zone.level === "veryHigh") {
      tips.push(
        "Choose 1–2 go-to whole-food snacks (e.g. fruit + nuts, yogurt, boiled eggs, hummus with veg) and keep them visible and easy."
      );
    } else if (snackQuality === "mixed") {
      tips.push(
        "For one snack per day, try a simple swap from a packaged option to a whole-food choice and see how your hunger responds."
      );
    }

    // Night snacking
    if (nightSnacking === "often" || nightSnacking === "sometimes") {
      tips.push(
        "If night snacking is a challenge, anchor a satisfying dinner (with protein and fiber) and set a ‘kitchen closed’ time, allowing only water or herbal tea after."
      );
    }

    // Emotional snacking
    if (emotionalSnacking === "often" || emotionalSnacking === "sometimes") {
      tips.push(
        "Notice 1–2 emotional triggers (e.g. “after work stress” or “late-night scrolling”). Try a non-food response first, like a walk, message to a friend, or short breathing break."
      );
    }

    // Portion size
    if (portionSize === "large" || zone.level === "high" || zone.level === "veryHigh") {
      tips.push(
        "Pre-portion snacks into small bowls or containers instead of eating from the bag or box."
      );
      tips.push(
        "Decide the portion before you start snacking, then put the package away so your environment does some of the work for you."
      );
    }

    // Drinks
    if (drinkType === "sugary") {
      tips.push(
        "Sugary drinks can double the impact of a snack. Try pairing at least one snack per day with water, sparkling water, or unsweetened tea instead."
      );
    }

    // General tips for all levels
    const general = [
      "Aim for at least some snacks to have both protein and fiber—this combination often holds you better than sugar alone.",
      "Check whether you’re actually hungry or just looking for stimulation, comfort, or a break.",
      "This tool is educational, not diagnostic. If you’re worried about binge eating or very strong loss-of-control snacking, consider speaking with a qualified professional.",
    ];

    // If risk is low, still give something
    if (zone.level === "low" && tips.length === 0) {
      tips.push(
        "Since your snack risk looks low, focus on maintaining routines that already work and adjusting gently if your goals or schedule change."
      );
    }

    return [...tips, ...general];
  };

  const badgeClass = (level) => {
    switch (level) {
      case "low":
        return "bg-emerald-100 text-emerald-700";
      case "moderate":
        return "bg-yellow-100 text-yellow-700";
      case "high":
        return "bg-orange-100 text-orange-700";
      case "veryHigh":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-md bg-white shadow-md rounded-xl p-6">
        <h2 className="text-2xl font-semibold text-center mb-2">
          Snack Risk Alert Helper
        </h2>
        <p className="text-gray-500 text-sm text-center mb-5">
          A quick look at how risky your snacking habits might be for
          overeating and energy swings. Informational only and{" "}
          <span className="font-semibold">not</span> a diagnosis or eating
          disorder assessment.
        </p>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Age + Sex */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium block">Age (years)</label>
              <input
                className={inputBase}
                type="number"
                placeholder="e.g. 29"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium block">Sex</label>
              <select
                className={inputBase}
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>
          </div>

          {/* Frequency */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              How many snack occasions do you have on a typical day?
            </label>
            <input
              className={inputBase}
              type="number"
              placeholder="e.g. 2"
              value={snacksPerDay}
              onChange={(e) => setSnacksPerDay(e.target.value)}
              required
            />
            <p className="text-[11px] text-gray-400">
              Count meaningful snack moments (e.g. a bar, a bowl of chips, a pastry)
              rather than every tiny bite.
            </p>
          </div>

          {/* Snack quality */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              Typical snack types
            </label>
            <select
              className={inputBase}
              value={snackQuality}
              onChange={(e) => setSnackQuality(e.target.value)}
            >
              <option value="mostlyWhole">
                Mostly whole foods (fruit, nuts, yogurt, boiled eggs, etc.)
              </option>
              <option value="mixed">
                Mix of whole-food and packaged snacks
              </option>
              <option value="mostlyUltra">
                Mostly packaged / ultra-processed snacks (chips, sweets, pastries)
              </option>
            </select>
          </div>

          {/* Night snacking */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              Late-night snacking (after dinner)
            </label>
            <select
              className={inputBase}
              value={nightSnacking}
              onChange={(e) => setNightSnacking(e.target.value)}
            >
              <option value="never">Rarely or never</option>
              <option value="sometimes">Sometimes (a few nights per week)</option>
              <option value="often">Often (most nights)</option>
            </select>
          </div>

          {/* Emotional snacking */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              How often do emotions drive your snacking?
            </label>
            <select
              className={inputBase}
              value={emotionalSnacking}
              onChange={(e) => setEmotionalSnacking(e.target.value)}
            >
              <option value="rare">
                Rarely – usually actual hunger or timing
              </option>
              <option value="sometimes">
                Sometimes – stress, boredom, or mood plays a role
              </option>
              <option value="often">
                Often – I frequently snack mainly because of emotions
              </option>
            </select>
          </div>

          {/* Portion size */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              Typical snack portion size
            </label>
            <select
              className={inputBase}
              value={portionSize}
              onChange={(e) => setPortionSize(e.target.value)}
            >
              <option value="small">
                Small (single piece/serving; small bowl)
              </option>
              <option value="medium">
                Medium (e.g. one bar + small drink; medium bowl)
              </option>
              <option value="large">
                Large (full bag/large bowl; multiple items at once)
              </option>
            </select>
          </div>

          {/* Drink type */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              Typical drink with snacks
            </label>
            <select
              className={inputBase}
              value={drinkType}
              onChange={(e) => setDrinkType(e.target.value)}
            >
              <option value="water">
                Water / unsweetened tea / black coffee
              </option>
              <option value="lowSugar">
                Low/no-calorie flavored drinks or lightly sweetened drinks
              </option>
              <option value="sugary">
                Sugary sodas, juices, sweetened coffee/tea, energy drinks
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition"
          >
            Run Snack Risk Check
          </button>
        </form>

        {/* ERROR */}
        {error && (
          <p className="mt-4 bg-red-100 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </p>
        )}

        {/* RESULT */}
        {result && (
          <div className="bg-gray-50 p-4 rounded-lg shadow-inner mt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-medium">Your Snack Risk Snapshot</h3>
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${badgeClass(
                  result.zone.level
                )}`}
              >
                {result.zone.label}
              </span>
            </div>

            <p className="text-xs text-gray-500 mb-3">
              Snack risk score (higher = more risk factors):{" "}
              <span className="font-semibold">{result.score}</span> / 40
            </p>

            <p className="text-sm text-gray-700 mb-2">
              {result.zone.description}
            </p>
            <p className="text-sm text-gray-700 mb-3">
              {result.interpretation}
            </p>

            <div className="mb-3">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                Key patterns detected
              </p>
              <p className="text-sm text-gray-700">{result.triggers}</p>
            </div>

            {result.tips?.length > 0 && (
              <>
                <h4 className="text-sm font-semibold mb-1">
                  Practical ideas to experiment with:
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {result.tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </>
            )}

            <hr className="my-3" />

            <p className="text-[11px] text-gray-400">
              This helper looks at common snack patterns, not medical labs or
              psychological assessments. It can’t diagnose eating disorders or
              health conditions. If you feel out of control around food or
              worried about your eating, please reach out to a qualified health
              professional for support.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
