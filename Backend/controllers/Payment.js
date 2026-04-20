const {instance} = require("../config/razorpay");
const User = require("../models/User");
const Course = require("../models/Course");
const { default: mongoose } = require("mongoose");
const mailSender = require("../utiils/mailSender");

exports.capturePayment = async(req, res) => {
    const {courseId} = req.body;
    const userId = req.user.id;

    // Validation
    try {
        const course = await Course.findById(courseId);
        const user = await User.findById(userId);
        if(!course){
            return res.status(401).json({
                success: false,
                message: "No course found"
            })
        }

        if(!user){
            return res.status(401).json({
                success: false,
                message: "No user found"
            })
        }
        const uid = new mongoose.Types.ObjectId(userId);
         if(course.studentEnrolled.includes(uid)){
                return res.status(403).json({
                    success: false,
                    message: "User already enrolled in course"
                })
    }
      const amount = course.price

        const options = {
            amount: amount*100,
            currency: "INR",
            receipt: Math.random()*Date.now().toString(),
            notes: {
                courseId: courseId,
                userId: userId
            }
        }
        const paymentResponse = await instance.orders.create(options);    
        console.log(paymentResponse);
        
        return res.status(200).json({
            success: true,
            courseName: course.courseName,
            courseDescription: course.description,
            thumbnail: course.thumbnail,
            orderId: paymentResponse.id,
            currency: paymentResponse.currency,
            amount: paymentResponse.amount
        })
        
    } catch (error) {
        console.log("Error occured in creating order: ", error);
        return res.status(500).json({
            success: false,
            message: "Error occured while finding course and user in create order"
        })
        
    }

  
}

// Verify signature of razorpay and server

exports.verifyPayment = async (req, res) => {
    const webhookSecret = "12345678";

    const signature = req.headers["x-razorpay-signature"];

    const shasum = crypto.createHmac("sha256", webhookSecret);
    shasum.update(JSON.stringify(req.body));
    const digest = shasum.digest("hex");
    if(signature === digest){
        console.log("Payment is Authorised")


        try {
            const {courseId, userId} = req.body.payload.payment.entity.notes;

            if(!courseId || !userId){
                res.status(404).json({
                    success: false,
                    message: "Data not found"
                })
            }

            const updatedCourse = findOneAndUpdate(
                {_id: courseId},
                {
                    $push:{studentEnrolled :userId}
                },
                {new: true}
            )

            const updatedUser = findOneAndUpdate(
                {_id: userId},
                {
                    $push: {courses: courseId}
                },
                {new: true}
            )

            const mailResponse = await mailSender(
                updatedUser.email,
                "Congratulations from codehelp",
                `Your Purchase successfully : ${updatedCourse.name}`

            )

            res.status(200).json({
                success: true,
                message: "Course Purchased successfully"
            })
            
        } catch (error) {
            console.log("Error occured while verifying signature: ", error);
            return res.status(500).json({
                success: false,
                message: "Error occured"
            })
            
        }
    }
}