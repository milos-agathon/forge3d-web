// ACES fitted transform used by Three.js. Surface encoding is applied separately.
fn aces_fitted_linear(rgb: vec3f) -> vec3f {
    let input_matrix = mat3x3f(vec3f(.59719,.07600,.02840), vec3f(.35458,.90834,.13383), vec3f(.04823,.01566,.83777));
    let output_matrix = mat3x3f(vec3f(1.60475,-.10208,-.00327), vec3f(-.53108,1.10813,-.07276), vec3f(-.07367,-.00605,1.07602));
    let x = input_matrix * (rgb / .6);
    let fit = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081);
    return clamp(output_matrix * fit, vec3f(0.0), vec3f(1.0));
}

