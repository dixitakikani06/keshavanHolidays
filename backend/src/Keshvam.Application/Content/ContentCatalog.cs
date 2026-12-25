namespace Keshvam.Application.Content;

public enum ContentKind { Line, Paragraph, Photo, Link }

public record ContentField(string Key, string Page, string Label, ContentKind Kind, string Default);

/// <summary>
/// Every editable text and photo on the website. To make something new editable,
/// add a line here and read the key in the frontend; no database change is needed.
/// </summary>
public static class ContentCatalog
{
    private const string Up = "/uploads/seed/";
    private static ContentField L(string k, string p, string l, string d) => new(k, p, l, ContentKind.Line, d);
    private static ContentField T(string k, string p, string l, string d) => new(k, p, l, ContentKind.Paragraph, d);
    private static ContentField P(string k, string p, string l, string d) => new(k, p, l, ContentKind.Photo, Up + d);
    private static ContentField U(string k, string p, string l, string d) => new(k, p, l, ContentKind.Link, d);

    public static readonly IReadOnlyList<ContentField> Fields =
    [
        L("home.line1", "Home", "Big headline, first line", "Your dream"),
        L("home.line2", "Home", "Big headline, second line", "destination"),
        L("home.intro", "Home", "Text above the planner", "Flights, hotels, visas and insurance, handled by one team in Gandhinagar."),
        L("home.scene2Title", "Home", "Plane scene 2, title", "Every seat, stay and stamp, sorted"),
        T("home.scene2Text", "Home", "Plane scene 2, text", "Flights, trains, cruises, hotels and visas, booked together so nothing is left to chase."),
        L("home.scene3Title", "Home", "Plane scene 3, title", "On call while you are away"),
        T("home.scene3Text", "Home", "Plane scene 3, text", "Our team supports you 24/7, from the moment you leave home until you are back."),
        L("home.placesTitle", "Home", "Destinations title", "Pick a window seat"),
        L("home.servicesTitle", "Home", "Services title", "One team for the whole trip"),
        P("home.servicesPhoto", "Home", "Services photo", "lake.webp"),
        L("home.routesTitle", "Home", "Globe title", "Where from Ahmedabad?"),
        T("home.routesText", "Home", "Globe text", "Choose a route and watch it fly, or drag the globe to look around."),
        L("home.stepsTitle", "Home", "Steps title", "From first call to touchdown"),
        L("step1.title", "Home", "Step 1, title", "Tell us the trip"),
        T("step1.text", "Home", "Step 1, text", "Call, WhatsApp, email or visit. Share the destination, dates, budget and who is travelling."),
        L("step2.title", "Home", "Step 2, title", "Compare packages"),
        T("step2.text", "Home", "Step 2, text", "We explain what is included, what is not, and help you compare options."),
        L("step3.title", "Home", "Step 3, title", "Make it yours"),
        T("step3.text", "Home", "Step 3, text", "Pick hotels, transport, sightseeing and meals. Add a cruise, a trek or a cultural tour."),
        L("step4.title", "Home", "Step 4, title", "We book it all"),
        T("step4.text", "Home", "Step 4, text", "Flights, trains, hotels, cruises and visas. You get one confirmation with every document."),
        L("step5.title", "Home", "Step 5, title", "Travel supported"),
        T("step5.text", "Home", "Step 5, text", "Our team is on call 24/7 during the trip."),
        L("home.reviewsTitle", "Home", "Reviews title", "Back home, and still talking about it"),
        L("home.enquiryTitle", "Home", "Enquiry title", "Where shall we take you?"),
        T("home.enquiryText", "Home", "Enquiry text", "Send the basics. We will come back with a plan and a clear price."),

        L("tours.title", "Tours", "Title", "All destinations"),
        T("tours.text", "Tours", "Text", "Every plan is customised, so ask us for dates and a price."),
        P("tours.photo", "Tours", "Top photo", "maldives.webp"),

        L("custom.title", "Custom trip", "Title", "A trip built around you"),
        T("custom.text", "Custom trip", "Text", "Tell us who is travelling and what you enjoy. We plan the route, the stays and the days to match."),
        P("custom.photo", "Custom trip", "Top photo", "bali.webp"),
        L("custom.ideasTitle", "Custom trip", "Trip ideas title", "Start from an idea"),
        L("custom.formTitle", "Custom trip", "Form title", "Describe your trip"),

        L("services.title", "Services", "Title", "Everything the journey needs"),
        T("services.text", "Services", "Text", "Packages, tickets, visas and insurance from one travel desk in Gandhinagar."),
        P("services.photo", "Services", "Top photo", "singapore.webp"),

        L("about.title", "About us", "Title", "Trips made for the people taking them"),
        P("about.photo", "About us", "Top photo", "ladakh.webp"),
        L("about.storyTitle", "About us", "Story title", "A travel desk in Gandhinagar"),
        T("about.storyText", "About us", "Story text", "Keshvam Holidays plans tailor-made travel for every budget and interest: family vacations, honeymoons, corporate tours and adventure trips.\n\nWe look after you from the moment the journey begins until it ends, with clear pricing and personal attention throughout."),
        P("about.storyPhoto", "About us", "Story photo", "kashmir.webp"),
        L("about.teamTitle", "About us", "Team title", "The people who plan your trip"),
        L("about.whyTitle", "About us", "Reasons title", "Why travellers choose us"),
        L("why1.title", "About us", "Reason 1, title", "Made for you"),
        T("why1.text", "About us", "Reason 1, text", "Every itinerary is built around your preferences, style and budget."),
        L("why2.title", "About us", "Reason 2, title", "Honest pricing"),
        T("why2.text", "About us", "Reason 2, text", "No hidden charges and no last-minute surprises."),
        L("why3.title", "About us", "Reason 3, title", "Expert guidance"),
        T("why3.text", "About us", "Reason 3, text", "Consultants who know the destinations and tell you what to expect."),
        L("why4.title", "About us", "Reason 4, title", "Trusted network"),
        T("why4.text", "About us", "Reason 4, text", "Reliable airlines, hotels, transport and local guides."),
        L("why5.title", "About us", "Reason 5, title", "There 24/7"),
        T("why5.text", "About us", "Reason 5, text", "Help before, during and after the trip."),

        L("contact.title", "Contact", "Title", "Let’s plan your trip"),
        T("contact.text", "Contact", "Text", "Tell us where you want to go. Or call, and talk it through."),
        L("contact.name1", "Contact", "First contact, name", "Rahul Parmar"),
        L("contact.phone1", "Contact", "First contact, phone", "+91 84606 86833"),
        L("contact.name2", "Contact", "Second contact, name", "Ashok Lagdhir"),
        L("contact.phone2", "Contact", "Second contact, phone", "+91 97273 38307"),
        L("contact.whatsapp", "Contact", "WhatsApp number", "+91 84606 86833"),
        L("contact.email", "Contact", "Email", "keshvamholidays@gmail.com"),
        T("contact.address", "Contact", "Office address", "C-107, The Landmark, opp. Spicy Street, Kudasan, Gandhinagar, Gujarat 382016"),
        U("contact.mapLink", "Contact", "Google Maps link", "https://b.igl.ink/GFiZ5L"),
        U("contact.instagram", "Contact", "Instagram link", "https://www.instagram.com/p/DJRWJFfSreV/"),
        U("contact.facebook", "Contact", "Facebook link", "")
    ];

    public static readonly IReadOnlyDictionary<string, ContentField> ByKey = Fields.ToDictionary(f => f.Key);
}
