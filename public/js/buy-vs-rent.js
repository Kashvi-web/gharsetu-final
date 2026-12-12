document.addEventListener("DOMContentLoaded", () => {
	const calculateBtn = document.getElementById("calculate-btn");
	const resultEl = document.getElementById("result");
	if (!calculateBtn || !resultEl) {
		return;
	}

	calculateBtn.addEventListener("click", () => {
		const homePrice = parseFloat(document.getElementById("homePrice").value);
		const downPayment = parseFloat(document.getElementById("downPayment").value);
		const monthlyRent = parseFloat(document.getElementById("monthlyRent").value);
		const rentDuration = parseFloat(document.getElementById("rentDuration").value);
		const netSalary = parseFloat(document.getElementById("netSalary").value);

		if (
			[homePrice, downPayment, monthlyRent, rentDuration, netSalary].some(
				(val) => Number.isNaN(val) || val < 0
			)
		) {
			resultEl.innerText = "Please enter valid non-negative numbers.";
			return;
		}

		const totalRentCost = monthlyRent * 12 * rentDuration;
		const totalBuyCost = Math.max(0, homePrice - downPayment);
		const decision =
			totalBuyCost <= totalRentCost
				? "Buying is better in the long run."
				: "Renting might be a better option for now.";

		resultEl.innerText = `Total Rent Cost: ₹${totalRentCost.toLocaleString("en-IN", {
			maximumFractionDigits: 2,
		})} | Total Buy Cost: ₹${totalBuyCost.toLocaleString("en-IN", {
			maximumFractionDigits: 2,
		})}\n${decision}`;
	});
});
