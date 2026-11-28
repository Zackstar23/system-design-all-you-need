using Sdayn.P00.UmlClassAndSequenceDiagramsIn15Minutes;

var latte = new MenuItem("Latte", 450);
var croissant = new MenuItem("Croissant", 300);
var espresso = new MenuItem("Espresso", 250);

// One list is reused to build both orders, the way a till screen is cleared between customers.
var lines = new List<OrderLine> { new(latte, 1), new(croissant, 1) };
var first = new Order(lines);

lines.Clear();
lines.Add(new OrderLine(espresso, 2));
var second = new Order(lines);

var checkout = new Checkout(Console.WriteLine);

Console.WriteLine($"Order 1: {first.Describe()}");
checkout.Run(first, new CardPayment(2000));

Console.WriteLine($"Order 2: {second.Describe()}");
checkout.Run(second, new CashPayment(400));
